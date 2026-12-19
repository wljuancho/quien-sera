import { esc } from '../core/dom.js'
import { header, footer } from './shared.view.js'
import { adminSidebarView } from './components/admin-sidebar.view.js'
import { adminOverviewView } from './components/admin-overview.view.js'
import { adminRoomsView } from './components/admin-rooms.view.js'
import { adminPlayersView } from './components/admin-players.view.js'
import { adminRoundsModalView } from './components/admin-rounds-modal.view.js'
import { confirmDialogView } from './components/confirm-dialog.view.js'

export function adminLoginView({ username = '', error = '', loading = false, lockedUntil = '' }) {
  return `
    ${header()}
    <main>
      <section class="hero enter-hero">
        <div class="shell hero-grid">
          <div class="rise">
            <h1 class="enter-title">Acceso administrador</h1>
            <p class="lede">Sesión protegida para revisar las partidas en curso.</p>
          </div>
        </div>
      </section>
      <section class="section shell admin-auth-shell">
        <form class="paper rise admin-login" data-form="admin-login">
          <p class="card-title">Iniciar sesión</p>
          ${lockedUntil ? `<p class="error" role="alert">Demasiados intentos. Podrás intentar nuevamente después de ${esc(lockedUntil)}.</p>` : ''}
          ${error ? `<p class="error" role="alert">${esc(error)}</p>` : ''}
          <label class="stack" for="admin-username">
            <span class="small muted">Usuario</span>
            <input class="input" id="admin-username" name="username" data-input="admin-username" autocomplete="username" maxlength="64" value="${esc(username)}" placeholder="Usuario" ${loading ? 'disabled' : ''} />
          </label>
          <label class="stack" for="admin-password">
            <span class="small muted">Contraseña</span>
            <input class="input" id="admin-password" name="password" data-input="admin-password" type="password" autocomplete="current-password" maxlength="128" placeholder="Contraseña" ${loading ? 'disabled' : ''} />
          </label>
          <button class="btn btn-block" type="submit" ${loading ? 'disabled' : ''}>${loading ? 'Verificando…' : 'Ingresar al dashboard'}</button>
        </form>
      </section>
    </main>
    ${footer()}`
}

export function adminDashboardView({
  rooms = [], players = [], votes = [], answers = [], questions = [], rounds = [],
  loading = false, error = '', section = 'overview', sidebarOpen = false,
  selectedRoomId = '', selectedPlayerToken = '', roundModal = '',
  confirmDialog = null,
}) {
  let content = ''
  if (section === 'rooms') {
    content = adminRoomsView({ rooms, players, rounds, votes, selectedRoomId })
  } else if (section === 'players') {
    content = adminPlayersView({ rooms, players, rounds, votes, selectedRoomId, selectedPlayerToken })
  } else {
    content = adminOverviewView({ rooms, players, rounds, loading, error })
  }

  const selectedRoom = rooms.find((room) => room.id === selectedRoomId)
  const roundsModal = roundModal && selectedRoom
    ? adminRoundsModalView({ room: selectedRoom, rounds, votes, players, modal: roundModal })
    : ''
  return `
    <div class="admin-page">
      ${adminSidebarView({ section, open: sidebarOpen })}
      <header class="admin-mobile-header">
        <button class="admin-hamburger" type="button" data-action="admin-menu-open" aria-label="Abrir menú">
          <span></span><span></span><span></span>
        </button>
        <strong>¿Quién será?</strong>
      </header>
      <main class="admin-main">${content}</main>
      ${roundsModal}
      ${confirmDialogView(confirmDialog || {})}
    </div>`
}
