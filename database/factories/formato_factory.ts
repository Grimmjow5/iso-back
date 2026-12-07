import factory from '@adonisjs/lucid/factories'
import Formato from '#models/formato'

export const FormatoFactory = factory
  .define(Formato, async ({ faker }) => {
    return {}
  })
  .build()