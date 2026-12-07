import factory from '@adonisjs/lucid/factories'
import Proceso from '#models/proceso'

export const ProcesoFactory = factory
  .define(Proceso, async ({ faker }) => {
    return {}
  })
  .build()