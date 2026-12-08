import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'registros_historials'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')

      table.integer('registro_id')
        .unsigned()
        .notNullable()
        .references('registros.id')

      table.jsonb('datos_anteriores')
      table.jsonb('datos_nuevos')

      table.integer('usuario_id')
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