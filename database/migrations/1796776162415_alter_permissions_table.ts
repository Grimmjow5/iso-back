import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'permissions'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('action',50).notNullable().alter()
      table.string('description',50).notNullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
    })
  }
}