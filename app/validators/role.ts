import vine, { SimpleMessagesProvider } from '@vinejs/vine'
import { normalizeRoleName } from '../utils/role_name.js'



const validatorName = () => vine
    .string()
    .trim()
    .minLength(1)
    .maxLength(255)
    .unique(async (db, value) => {
        const existingRole = await db
            .from('roles')
            .where('nameNormaliced', normalizeRoleName(value))
            .first()

        return !existingRole
    });
const validatorStatus = () => vine.enum(['activo', 'inactivo']).nullable().optional();


export const roleValidator = vine.create({
    name: validatorName(),
    status: validatorStatus(),
})

export const roleValidatorUpdate = vine.create({
    id: vine.number().exists(async (db, value) => {
        let exist = await db.from('roles').where('id', value).first()
        return !!exist;
    }),
    name: validatorName(),
    status: validatorStatus(),
})
const customMessagesProvider = new SimpleMessagesProvider({
    'id.required': 'El id del rol es requerido',
    'id.exists': 'El rol no existe',
    'name.required': 'El nombre del rol es requerido',
    'name.minLength': 'El nombre del rol debe tener al menos 1 caracter',
    'name.maxLength': 'El nombre del rol no puede tener más de 255 caracteres',
    'database.unique': 'El nombre del rol ya existe',
    'status.enum': 'El estado del rol debe ser "activo" o "inactivo"',
})

roleValidator.messagesProvider = customMessagesProvider
roleValidatorUpdate.messagesProvider = customMessagesProvider
