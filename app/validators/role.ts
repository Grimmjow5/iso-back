import vine, { SimpleMessagesProvider } from '@vinejs/vine'
import { normalizeRoleName } from '../utils/role_name.js'



const validatorName = (id?: number) => vine
    .string()
    .trim()
    .minLength(1)
    .maxLength(255)
    .unique(async (db, value) => {
        const query = db
            .from('roles')
            .where('nameNormaliced', normalizeRoleName(value))

        if (id !== undefined) {
            query.whereNot('id', id);
        }
        const existingRole = await query.first();
        return !existingRole
    });
const validatorStatus = () => vine.enum(['activo', 'inactivo']).nullable().optional();


export const roleValidator = vine.create({
    name: validatorName(),
    status: validatorStatus(),
  permissionIds: vine
    .array(vine.number().exists({ table: 'permissions', column: 'id' }))
    .optional(),
})

const customMessagesProvider = new SimpleMessagesProvider({
    'id.required': 'El id del rol es requerido',
    'id.database.exists': 'El rol no existe',
    'name.required': 'El nombre del rol es requerido',
    'name.minLength': 'El nombre del rol debe tener al menos 1 caracter',
    'name.maxLength': 'El nombre del rol no puede tener más de 255 caracteres',
    'name.database.unique': 'El nombre del rol ya existe',
    'status.enum': 'El estado del rol debe ser "activo" o "inactivo"',
})

export const roleValidatorUpdate = (id?: number) => {

    let schema = vine.create({
        id: vine.number().exists({ table: 'roles', column: 'id' }),
        name: validatorName(id),
        status: validatorStatus(),
    })

    schema.messagesProvider = customMessagesProvider
    return schema;
}

roleValidator.messagesProvider = customMessagesProvider
