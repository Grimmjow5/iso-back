import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'registros'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('formato_version_id')
        .unsigned()
        .notNullable()
        .references('formatos_versiones.id')
      table.string('folio', 20).unique().notNullable()
      table.jsonb('datos').notNullable()
      table
        .enum('estado', ['borrador', 'enviado', 'aprobado', 'rechazado'])
        .defaultTo('borrador')
      table.integer('creado_por')
      .unsigned()
      .notNullable()
      .references('users.id')
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}