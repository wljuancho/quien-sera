import './styles/tokens.css'
import './styles/base.css'
import './styles/components.css'
import './styles/admin.css'
import { startRouter } from './core/router.js'
import { landingController } from './controllers/landing.controller.js'
import { enterController } from './controllers/enter.controller.js'
import { roomController } from './controllers/room.controller.js'
import { adminController } from './controllers/admin.controller.js'

let active = null

function activate(next, code) {
  if (active && active !== next) active.deactivate()
  active = next
  next.activate(code)
}

startRouter({
  landing: () => activate(landingController),
  enter: () => activate(enterController),
  room: (code) => activate(roomController, code),
  admin: () => activate(adminController),
})
