import User from '#models/user'
import { signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import UserTransformer from '#transformers/user_transformer'

export default class NewAccountController {
  async store({ request, serialize }: HttpContext) {
    const { fullName, email, password, rol } = await request.validateUsing(signupValidator)

    const user = await User.create({ fullName, email, password })
    if (rol) {
     await user.related('roles').attach([rol]) // Assign the default role to the new user
    }
    return serialize({
      user: UserTransformer.transform(user),
    })
  }


}
