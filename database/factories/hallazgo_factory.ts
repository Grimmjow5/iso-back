import factory from '@adonisjs/lucid/factories'
import Hallazgo from '#models/hallazgo'

export const HallazgoFactory = factory
  .define(Hallazgo, async ({ faker }) => {
    return {}
  })
  .build()