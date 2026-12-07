import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'formatos'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('codigo', 30).notNullable()
      table.string('codigo_normalized', 30).unique().notNullable()

      table.string('name', 30).notNullable()
      table.string('name_normalized', 30).notNullable()

      table.integer('proceso_id')
      .unsigned()
      .notNullable()
      .references('procesos.id')

      table.timestamp('created_at')
      table.timestamp('updated_at')


   
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}