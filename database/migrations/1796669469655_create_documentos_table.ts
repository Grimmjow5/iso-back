import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'documentos'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('codigo').unique().notNullable()
      
      table.string('titulo', 255).notNullable()

      table.string('titulo_normaliced', 255)
      .unique().notNullable()
      table.enum('tipo',
        ['procedimiento', 'manual', ' intructivo'])
        .notNullable()
        .defaultTo('manual')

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