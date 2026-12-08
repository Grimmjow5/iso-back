import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'auditorias'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.enum('tipo', ['interna', 'externa']).defaultTo('interna')
      table.string('alcance').nullable
      table.timestamp('fecha_inicio').notNullable()
      table.timestamp('fecha_final').notNullable()
      table.
        integer('auditor_lider_id').unsigned()
        .notNullable()
        .references('users.id')
        //table.string('estado') //Para que es este campo el estado de la auditoria si es que se paso
      


      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}