import Role from '#models/role'
import { roleValidator, roleValidatorUpdate } from '#validators/role'
import type { HttpContext } from '@adonisjs/core/http'

export default class GeneralRolesController {
  /**
   * Create a role
   */
  async store({ request, serialize }: HttpContext) {
    const { name, status } = await request.validateUsing(roleValidator)

    const role = await Role.create({ name, status })

    return serialize({
      role,
    })
  }

  /**
   * Show individual record
   */
  async show() {

  }

 
  /**
   * Handle form submission for the edit action
   */
  async update({request, serialize}:HttpContext) {
    const { name, status } = await request.validateUsing(roleValidatorUpdate)

    const role = await Role.findOrFail(request.param('id'))

    role.name = name
    if (status !== undefined) {
      role.status = status
    }

    await role.save()

    return serialize({
      role,
    })
  }

  /**
   * Delete record
   */
  async destroy() {}
}
