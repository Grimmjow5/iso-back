import factory from '@adonisjs/lucid/factories'
import Modulo from '#models/modulo'

export const ModuloFactory = factory
  .define(Modulo, async ({ faker }) => {
    return {}
  })
  .build()