import { createHash } from 'node:crypto'
import jwt, { type JwtPayload } from 'jsonwebtoken'
import { symbols, errors } from '@adonisjs/auth'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type { HttpContext } from '@adonisjs/core/http'
import type { AuthClientResponse, GuardContract } from '@adonisjs/auth/types'
import { DateTime, type DurationLike } from 'luxon'

function hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex')
}

function normalizeUserId(userId: string | number | BigInt): string | number {
    if (typeof userId === 'string' || typeof userId === 'number') {
        return userId
    }

    return userId.toString()
}

/**
 * Bridge between the user provider and the guard.
 */
export type JwtGuardUser<RealUser> = {
    getId(): string | number | BigInt
    getOriginal(): RealUser
}


type ConfigToken = {
    tokenType: 'access' | 'refresh',
    userId: string | number,
    exp: DurationLike
}

type GeneratedToken = {
    issuedAt: DateTime
    expiresAt: DateTime
    hash: string
}

type StoredTokenName = 'access' | 'refresh'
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
        const userId = normalizeUserId(providerUser.getId())


        const accessToken = this.generateTokenHash(
            {
                userId,
                tokenType: 'access',
                exp: { minutes: 15 }
            },
        )
        const refreshToken = this.generateTokenHash({
            userId,
            tokenType: 'refresh',
            exp: { hours: 2 }
        })

        const persistTokens = async (trx: TransactionClientContract) => {
            await this.persistToken(trx, userId, 'access', accessToken)
            await this.persistToken(trx, userId, 'refresh', refreshToken)
        }

        if (transaction) {
            await persistTokens(transaction)
        } else {
            await db.transaction(persistTokens)
        }

        this.#ctx.response.cookie('refresh_token', refreshToken.hash, {
            expires: refreshToken.expiresAt.toJSDate()
        });

        return {
            type: 'bearer',
            token: accessToken,
        }
    }

    private async persistToken(
        transaction: TransactionClientContract,
        userId: string | number,
        name: StoredTokenName,
        token: GeneratedToken
    ) {
        const existingToken = await transaction
            .from('auth_access_tokens')
            .where('tokenable_id', userId)
            .where('type', 'jwt')
            .where('name', name)
            .first()

        const tokenHash = hashToken(token.hash)
        const tokenFields = {
            hash: tokenHash,
            abilities: JSON.stringify(['*']),
            updated_at: token.issuedAt.toJSDate(),
            expires_at: token.expiresAt.toJSDate(),
        }

        if (existingToken) {
            await transaction
                .from('auth_access_tokens')
                .where('id', existingToken.id)
                .update(tokenFields)
            return
        }

        await transaction.table('auth_access_tokens').insert({
            tokenable_id: userId,
            type: 'jwt',
            name,
            ...tokenFields,
            created_at: token.issuedAt.toJSDate(),
        })
    }

    private generateTokenHash({ exp, tokenType, userId, }: ConfigToken) {
        const issuedAt = DateTime.now().setZone('America/Mexico_City');
        const issuedAtSeconds = issuedAt.toSeconds()
        const expiresAt = issuedAt.plus(exp) // 15 minutes in seconds
        return {
            issuedAt,
            expiresAt,
            hash: jwt.sign(
                {
                    userId,
                    tokenType,
                    iat: issuedAtSeconds,
                    exp: expiresAt.toSeconds()
                },
                this.#options.secret
            )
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

        const tokenHash = hashToken(token)
        const tokenRecord = await db
            .from('auth_access_tokens')
            .where('tokenable_id', payload.userId)
            .where('name', 'access')
            .where('hash', tokenHash)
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
    async generateRefresh(user: UserProvider[typeof symbols.PROVIDER_REAL_USER],) {
        const providerUser = await this.#userProvider.createUserForGuard(user)
        const userId = normalizeUserId(providerUser.getId())
        const tokenRefresh = this.generateTokenHash({
            userId,
            tokenType: 'refresh',
            exp: { hours: 2 }
        })
        return tokenRefresh;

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
            .whereIn('name', ['access', 'refresh'])
            .delete()

        this.#ctx.response.clearCookie('refresh_token')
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
