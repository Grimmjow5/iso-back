import factory from '@adonisjs/lucid/factories'
import Documento from '#models/documento'

export const DocumentoFactory = factory
  .define(Documento, async ({ faker }) => {
    return {}
  })
  .build()