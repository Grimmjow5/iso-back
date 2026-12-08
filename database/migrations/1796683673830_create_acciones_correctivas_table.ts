import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'acciones_correctivas'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')

      table.integer('hallazgo_id')
        .unsigned()
        .notNullable()
        .references('hallazgos.id')

      table.string('causa_raiz').notNullable()
      table.string('accion').notNullable()
      
      table.integer('responsable_id')
        .unsigned()
        .notNullable()
        .references('users.id')

      table.timestamp('fecha_compromiso').nullable()
      table.timestamp('feecha_cierre').nullable()
      table.string('verificacion_eficacia').nullable()
      table.enum('estado', ['abierta', 'en_proceso', 'cerrada', 'verificada']).defaultTo('abierta')


      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}