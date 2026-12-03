import vine,{SimpleMessagesProvider} from '@vinejs/vine'

/**
 * Shared rules for email and password.
 */
const email = () => vine.string().email().maxLength(254)
const password = () => vine.string().minLength(8).maxLength(32)

/**
 * Validator to use when performing self-signup
 */
export const signupValidator = vine.create({
  fullName: vine.string().nullable(),
  email: email().unique({ table: 'users', column: 'email' }),
  rol: vine.number().exists({ table: 'roles', column: 'id' }).optional(),
  password: password(),
  passwordConfirmation: password().sameAs('password'),
})

signupValidator.messagesProvider = new SimpleMessagesProvider({
  'fullName.required': 'El nombre completo es requerido',
  'email.required': 'El correo es requerido',
  'email.database.unique': 'Correo ya registrado',
  'rol.database.exists': 'El rol no existe',
  'passwordConfirmation.sameAs': 'Las contraseñas no coinciden',
  'password.minLength': 'La contraseña debe tener al menos 8 caracteres',
  'password.maxLength': 'La contraseña no puede tener más de 32 caracteres',

})
/**
 * Validator to use before validating user credentials
 * during login
 */
export const loginValidator = vine.create({
  email: email(),
  password: vine.string(),
})
