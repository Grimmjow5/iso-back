import factory from '@adonisjs/lucid/factories'
import DocumentosVersione from '#models/documentos_versione'

export const DocumentosVersioneFactory = factory
  .define(DocumentosVersione, async ({ faker }) => {
    return {}
  })
  .build()