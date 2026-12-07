import factory from '@adonisjs/lucid/factories'
import Departamento from '#models/departamento'

export const DepartamentoFactory = factory
  .define(Departamento, async ({ faker }) => {
    return {}
  })
  .build()