import { RoleSchema } from '#database/schema'
import { beforeCreate, beforeUpdate } from '@adonisjs/lucid/orm'
import { normalizeRoleName } from '../utils/role_name.js'

export default class Role extends RoleSchema {
  @beforeCreate()
  public static normalizeName(role: Role) {
    role.nameNormaliced = normalizeRoleName(role.name)
  }
  @beforeUpdate()
  public static normalizeNameOnUpdate(role: Role) {
    role.nameNormaliced = normalizeRoleName(role.name)
  }
  

}
