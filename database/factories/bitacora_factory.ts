import factory from '@adonisjs/lucid/factories'
import Bitacora from '#models/bitacora'

export const BitacoraFactory = factory
  .define(Bitacora, async ({ faker }) => {
    return {}
  })
  .build()