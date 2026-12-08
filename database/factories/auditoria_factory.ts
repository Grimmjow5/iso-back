import factory from '@adonisjs/lucid/factories'
import Auditoria from '#models/auditoria'

export const AuditoriaFactory = factory
  .define(Auditoria, async ({ faker }) => {
    return {}
  })
  .build()