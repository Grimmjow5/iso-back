import factory from '@adonisjs/lucid/factories'
import RegistrosHistorial from '#models/registros_historial'

export const RegistrosHistorialFactory = factory
  .define(RegistrosHistorial, async ({ faker }) => {
    return {}
  })
  .build()