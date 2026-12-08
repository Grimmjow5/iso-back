import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'bitacoras'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.bigIncrements('id')
      table.integer('usuario_id')
      table.string('accion').notNullable()
      table.jsonb('detalle')
      table.string('ip')//Este como se puede usar !?
      

      table.timestamp('created_at')
      
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}