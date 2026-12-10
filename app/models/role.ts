import { RoleSchema } from '#database/schema'
import { beforeCreate, beforeUpdate, manyToMany } from '@adonisjs/lucid/orm'
import Permission from '#models/permission'
import type { ManyToMany } from '@adonisjs/lucid/types/relations'
import { normalizeRoleName } from '../utils/role_name.js'

export default class Role extends RoleSchema {
  @manyToMany(() => Permission, {
    pivotTable: 'role_permissions',
    pivotForeignKey: 'role_id',
    pivotRelatedForeignKey: 'permission_id',
  })
  declare permissions: ManyToMany<typeof Permission>

  @beforeCreate()
  public static normalizeName(role: Role) {
    role.nameNormaliced = normalizeRoleName(role.name)
  }
  @beforeUpdate()
  public static normalizeNameOnUpdate(role: Role) {
    role.nameNormaliced = normalizeRoleName(role.name)
  }
  

}
