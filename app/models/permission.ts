import { PermissionSchema } from '#database/schema'
import Modulo from '#models/modulo'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class Permission extends PermissionSchema {
  @belongsTo(() => Modulo, { foreignKey: 'moduloId' })
  declare modulo: BelongsTo<typeof Modulo>
}
