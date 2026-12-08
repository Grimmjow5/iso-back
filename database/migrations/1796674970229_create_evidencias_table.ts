import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'evidencias'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')

      table.integer('registros_id')
        .unsigned()
        .notNullable()
        .references('registros.id')

      table.string('archivo_url').notNullable()
      table.string('hash_sha256').notNullable()

      table.integer('subido_por')
        .notNullable()
        .unsigned()
        .references('users.id')

        
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}