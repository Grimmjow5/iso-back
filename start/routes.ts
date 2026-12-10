/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'
import { controllers } from '#generated/controllers'

router.get('/', () => {
  return { hello: 'world' }
})

router
  .group(() => {
    router
      .group(() => {
        router.post('signup', [controllers.NewAccount, 'store'])
        router.post('login', [controllers.AccessTokens, 'store'])
        
      })
      .prefix('auth')
      .as('auth')

    router
      .group(() => {
        router.get('profile', [controllers.Profile, 'show'])
        router.post('logout', [controllers.AccessTokens, 'destroy'])
      })
      .prefix('account')
      .as('profile')
      .use(middleware.auth({guards:['jwt']}))

      router.group(() => {
        router.post('roles', [controllers.GeneralRoles,'store'])
        router.get('roles',[controllers.GeneralRoles,'show'])
        router.put('roles/:id', [controllers.GeneralRoles,'update'])
        router.delete('roles/:id', [controllers.GeneralRoles,'destroy'])

      })
      .prefix('rol')
      .as('rol')
      //.use(middleware.auth({guards:['jwt']}))

  })
  .prefix('/api/v1')
