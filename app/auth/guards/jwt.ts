import { createHash } from 'node:crypto'
import jwt, { type JwtPayload } from 'jsonwebtoken'
import { symbols, errors } from '@adonisjs/auth'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type { HttpContext } from '@adonisjs/core/http'
import type { AuthClientResponse, GuardContract } from '@adonisjs/auth/types'
import { DateTime } from 'luxon'

function hashAccessToken(token: string) {
    return createHash('sha256').update(token).digest('hex')
}

/**
 * Bridge between the user provider and the guard.
 */
export type JwtGuardUser<RealUser> = {
    getId(): string | number | BigInt
    getOriginal(): RealUser
}

/**
 * Interface for user providers compatible with the JWT guard.
 */
export interface JwtUserProviderContract<RealUser> {
    [symbols.PROVIDER_REAL_USER]: RealUser
    createUserForGuard(user: RealUser): Promise<JwtGuardUser<RealUser>>
    findById(identifier: string | number | BigInt): Promise<JwtGuardUser<RealUser> | null>
}

/**
 * Configuration options for the JWT guard.
 */
export type JwtGuardOptions = {
    secret: string
}

/**
 * JWT authentication guard implementation.
 */
export class JwtGuard<
    UserProvider extends JwtUserProviderContract<unknown>,
> implements GuardContract<UserProvider[typeof symbols.PROVIDER_REAL_USER]> {
    declare [symbols.GUARD_KNOWN_EVENTS]: {}

    driverName: 'jwt' = 'jwt'
    authenticationAttempted: boolean = false
    isAuthenticated: boolean = false
    user?: UserProvider[typeof symbols.PROVIDER_REAL_USER]

    #ctx: HttpContext
    #userProvider: UserProvider
    #options: JwtGuardOptions
    #tokenHash?: string
    #tokenableId?: string | number

    constructor(ctx: HttpContext, userProvider: UserProvider, options: JwtGuardOptions) {
        this.#ctx = ctx
        this.#userProvider = userProvider
        this.#options = options
    }

    async generate(
        user: UserProvider[typeof symbols.PROVIDER_REAL_USER],
        transaction?: TransactionClientContract
    ) {

        const providerUser = await this.#userProvider.createUserForGuard(user)
        const userId = providerUser.getId()

        const issuedAt = DateTime.now().setZone('America/Mexico_City');
        const issuedAtSeconds = issuedAt.toSeconds()
        const expiresAt = issuedAt.plus({ hours: 2 }) // 15 minutes in seconds

        const token = jwt.sign(
            {
                userId,
                tokenType: 'access',
                iat: issuedAtSeconds,
                exp: expiresAt.toSeconds()
            },
            this.#options.secret
        )

        const query = db.table('auth_access_tokens')
        if (transaction) {
            query.useTransaction(transaction)
        }

        let existingToken = await db
            .from('auth_access_tokens')
            .where('tokenable_id', Number(userId))
            .where('type', 'jwt')
            .where('name', 'access')
            .first();

        console.log('Existing Token:', existingToken);
        if (existingToken) {
            await db.from('auth_access_tokens')
                .where('id', existingToken?.id)
                .update({
                    name: 'access',
                    hash: hashAccessToken(token),
                    updated_at: issuedAt.toFormat('dd/MM/yyyy HH:mm:ss'),
                    expires_at: expiresAt.toFormat('dd/MM/yyyy HH:mm:ss'),
                })
        } else {

            await query.insert({
                tokenable_id: userId,
                type: 'jwt',
                name: 'access',
                hash: hashAccessToken(token),
                abilities: JSON.stringify(['*']),
                created_at: issuedAt.toFormat('dd/MM/yyyy HH:mm:ss'),
                expires_at: expiresAt.toFormat('dd/MM/yyyy HH:mm:ss'),
            })
        }


        return {
            type: 'bearer',
            token,
        }
    }

    async authenticate(): Promise<UserProvider[typeof symbols.PROVIDER_REAL_USER]> {
        if (this.authenticationAttempted) {
            return this.getUserOrFail()
        }
        this.authenticationAttempted = true

        const authHeader = this.#ctx.request.header('authorization')
        if (!authHeader) {
            throw new errors.E_UNAUTHORIZED_ACCESS('Unauthorized access', {
                guardDriverName: this.driverName,
            })
        }

        const [, token] = authHeader.split('Bearer ')
        if (!token) {
            throw new errors.E_UNAUTHORIZED_ACCESS('Unauthorized access', {
                guardDriverName: this.driverName,
            })
        }

        let payload: JwtPayload | string
        try {
            payload = jwt.verify(token, this.#options.secret)
        } catch (error) {
            if (error) {
                throw new errors.E_UNAUTHORIZED_ACCESS('Unauthorized access', {
                    guardDriverName: this.driverName,
                })
            }

            throw error
        }
        if (
            typeof payload !== 'object' ||
            payload === null ||
            !('userId' in payload) ||
            payload.tokenType !== 'access' ||
            (typeof payload.userId !== 'string' && typeof payload.userId !== 'number')
        ) {
            throw new errors.E_UNAUTHORIZED_ACCESS('Unauthorized access', {
                guardDriverName: this.driverName,
            })
        }

        const tokenHash = hashAccessToken(token)
        const tokenRecord = await db
            .from('auth_access_tokens')
            .where('tokenable_id', payload.userId)
            .where('type', 'jwt')
            .where('hash', tokenHash)
            .where('expires_at', '>', new Date())
            .first()

        if (!tokenRecord) {
            throw new errors.E_UNAUTHORIZED_ACCESS('Unauthorized access', {
                guardDriverName: this.driverName,
            })
        }

        const providerUser = await this.#userProvider.findById(payload.userId)
        if (!providerUser) {
            throw new errors.E_UNAUTHORIZED_ACCESS('Unauthorized access', {
                guardDriverName: this.driverName,
            })
        }

        this.user = providerUser.getOriginal()
        this.#tokenHash = tokenHash
        this.#tokenableId = payload.userId
        this.isAuthenticated = true
        return this.user
    }

    async revoke() {
        if (!this.isAuthenticated || !this.#tokenHash || this.#tokenableId === undefined) {
            throw new errors.E_UNAUTHORIZED_ACCESS('Unauthorized access', {
                guardDriverName: this.driverName,
            })
        }

        await db
            .from('auth_access_tokens')
            .where('tokenable_id', this.#tokenableId)
            .where('type', 'jwt')
            .where('hash', this.#tokenHash)
            .delete()

        this.#tokenHash = undefined
        this.isAuthenticated = false
    }

    async check(): Promise<boolean> {
        try {
            await this.authenticate()
            return true
        } catch {
            return false
        }
    }

    getUserOrFail(): UserProvider[typeof symbols.PROVIDER_REAL_USER] {
        if (!this.user) {
            throw new errors.E_UNAUTHORIZED_ACCESS('Unauthorized access', {
                guardDriverName: this.driverName,
            })
        }

        return this.user
    }

    async authenticateAsClient(
        user: UserProvider[typeof symbols.PROVIDER_REAL_USER]
    ): Promise<AuthClientResponse> {
        const token = await this.generate(user)

        return {
            headers: {
                authorization: `Bearer ${token.token}`,
            },
        }
    }
}
