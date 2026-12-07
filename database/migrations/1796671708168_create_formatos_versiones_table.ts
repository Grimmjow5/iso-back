import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'formatos_versiones'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('formato_id')
        .unsigned()
        .nullable()
        .references('formatos.id')

      table.integer('version').notNullable()
      table.jsonb('esquema').notNullable()
      table.jsonb('flujo').notNullable()
      table.enum('estado',['borrador','vigente','obsoleto']).defaultTo('borrador')
      
      table.unique(['formato_id','version'])
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}