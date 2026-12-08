import { BaseSchema } from '@adonisjs/lucid/schema'


//Se añadira allaszgo por clausula no cumplida 
export default class extends BaseSchema {
  protected tableName = 'hallazgos'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')

      table.integer('auditoria_id')
        .notNullable()
        .unsigned()
        .references('auditorias.id')
      table.integer('proceso_id')
        .notNullable()
        .unsigned()
        .references('procesos.id')

      table.string('cluasula',100).notNullable()
      table.enum('tipo',['no_conformidad','observacion','oportunidad']).defaultTo('no_conformidad')
      table.string('descripcion').notNullable()
      table.string('estado').notNullable()


      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}