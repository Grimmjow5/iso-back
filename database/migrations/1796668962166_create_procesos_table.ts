import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'procesos'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
      .integer('departamento_id')
      .unsigned() //No acepta 
      .notNullable()//No acepta null
      .references('departamentos.id')

      table.string('codigo').unique().notNullable()//Aqui tengo duda es posible que solo un codigo le pertenezca un solo departamento ?      
      table.string('nombre').notNullable()


      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}