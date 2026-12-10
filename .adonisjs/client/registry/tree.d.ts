/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  auth: {
    newAccount: {
      store: typeof routes['auth.new_account.store']
    }
    accessTokens: {
      store: typeof routes['auth.access_tokens.store']
    }
  }
  profile: {
    profile: {
      show: typeof routes['profile.profile.show']
    }
    accessTokens: {
      destroy: typeof routes['profile.access_tokens.destroy']
    }
  }
  rol: {
    generalRoles: {
      store: typeof routes['rol.general_roles.store']
      show: typeof routes['rol.general_roles.show']
      update: typeof routes['rol.general_roles.update']
      destroy: typeof routes['rol.general_roles.destroy']
    }
  }
}
