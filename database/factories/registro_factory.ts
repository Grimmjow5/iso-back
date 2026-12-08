import factory from '@adonisjs/lucid/factories'
import Registro from '#models/registro'

export const RegistroFactory = factory
  .define(Registro, async ({ faker }) => {
    return {}
  })
  .build()