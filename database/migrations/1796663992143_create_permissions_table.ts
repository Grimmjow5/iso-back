import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'permissions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('modulo_id')
        .unsigned()
        .notNullable()
        .references('modulos.id')
        .onDelete('CASCADE')

      table.string('action', 255).notNullable()
      
      table.unique(['modulo_id', 'action'])
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
      
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}