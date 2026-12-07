import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'documentos_versiones'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')

      table.integer('documento_id')
        .unsigned()
        .notNullable()
        .references('documentos.id')

      table.integer('version').notNullable()
      table.string('archivo_url').notNullable()
      table.string('hash_sha256').notNullable()
      table.enum('estado', ['borrador', 'en_revision', 'vigente', 'obsoleto']).defaultTo('borrador')
      table.string('cambios', 255).nullable()
      table.integer('creado_por')
        .unsigned()
        .notNullable()
        .references('users.id')
        .onDelete('CASCADE')

      table.timestamp('vigente_desde')
      table.timestamp('created_at')
      table.timestamp('updated_at')

      table.unique(['documento_id','version'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}