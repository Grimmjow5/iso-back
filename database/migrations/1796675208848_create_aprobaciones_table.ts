import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'aprobaciones'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')

      //table.string('entidad')//Falta definir el tipo de aprobaciones

      table.integer('paso').notNullable()
      table.integer('aprobador_por')
      .unsigned()
      .notNullable()
      .references('users.id')

      table.enum('decision',['pendiente','aprobado','rechazado']).defaultTo('pendiente')
      table.string('comentario',100).nullable()
      
  


      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}