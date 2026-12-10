import Role from '#models/role'
import { roleValidator, roleValidatorUpdate } from '#validators/role'
import db from '@adonisjs/lucid/services/db'
import type { HttpContext } from '@adonisjs/core/http'

const actionLabels: Record<string, string> = {
  create: 'crear',
  read: 'leer',
  update: 'actualizar',
  delete: 'eliminar',
}

export default class GeneralRolesController {
  /**
   * Create a role
   */
  async store({ request, serialize }: HttpContext) {
    const { name, status, permissionIds = [] } = await request.validateUsing(roleValidator)
    const uniquePermissionIds = [...new Set(permissionIds)]

    const role = await db.transaction(async (trx) => {
      const newRole = await Role.create({ name, status }, { client: trx })

      if (uniquePermissionIds.length > 0) {
        await newRole.related('permissions').attach(uniquePermissionIds)
      }

      return newRole
    })

    return serialize({
      role,
    })
  }

  /**
   * Show individual record
   */
  async show({ serialize }: HttpContext) {
    const roles = await Role.query().preload('permissions', (permissionsQuery) => {
      permissionsQuery.preload('modulo')
    })

    const formattedRoles = roles.map((role) => ({
      ...role.serialize(),
      permissions: role.permissions.map((permission) => {
        const accion = actionLabels[permission.action.toLowerCase()] ?? permission.action

        return {
          modulo: permission.moduloId,
          accion,
          field: `${permission.modulo.slug}.${accion}`,
        }
      }),
    }))

    return serialize(formattedRoles)
  }


  /**
   * Handle form submission for the edit action
   */
  async update({ request, serialize, params }: HttpContext) {

    const validator = roleValidatorUpdate(params.id);
    const payload = await request.validateUsing(validator, {
      data: {
        ...request.all(),
        id: Number(params.id)
      }
    })
    const role = await Role.findOrFail(payload.id)

    role.name = payload.name
    if (payload.status !== undefined) {
      role.status = payload.status
    }

    await role.save()

    return serialize({
      role,
    })
  }

  /**
   * Delete record
   */
  async destroy() {


  }
}
