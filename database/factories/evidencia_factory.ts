import factory from '@adonisjs/lucid/factories'
import Evidencia from '#models/evidencia'

export const EvidenciaFactory = factory
  .define(Evidencia, async ({ faker }) => {
    return {}
  })
  .build()