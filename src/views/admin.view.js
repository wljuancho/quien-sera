import { esc } from '../core/dom.js'
import { header, footer } from './shared.view.js'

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

function statusLabel(status) {
  return status === 'jugando' ? 'En juego'
    : status === 'lobby' ? 'En sala'
      : status === 'resultados' ? 'Mostrando resultados'
        : status === 'finalizada' ? 'Finalizada'
          : status || 'Sin estado'
}

export function adminDashboardView({ rooms = [], players = [], votes = [], answers = [], questions = [], loading = false, error = '' }) {
  const activeRooms = rooms.filter((room) => room.status !== 'finalizada')
  const finishedRooms = rooms.filter((room) => room.status === 'finalizada')
  const playerCount = new Set(players.map((player) => player.id)).size

  return `
    <div class="admin-page">
      <header class="topbar shell admin-topbar">
        <a class="wordmark" href="#/" aria-label="¿Quién será? Inicio">
          <span class="mark" aria-hidden="true">¿</span><span>¿Quién será?</span>
        </a>
        <button class="btn btn-quiet" type="button" data-action="admin-logout">Cerrar sesión</button>
      </header>
      <main class="shell admin-shell">
        <div class="admin-heading rise">
          <div>
            <p class="card-title">Panel administrativo</p>
            <h1>Actividad de partidas</h1>
          </div>
          <button class="btn btn-outline" type="button" data-action="admin-refresh" ${loading ? 'disabled' : ''}>${loading ? 'Actualizando…' : 'Actualizar datos'}</button>
        </div>
        ${error ? `<p class="error" role="alert">${esc(error)}</p>` : ''}
        ${loading ? '<p class="notice" role="status">Cargando información…</p>' : ''}
        <div class="admin-stats">
          <article class="paper rise"><p class="small muted">Salas totales</p><strong>${rooms.length}</strong></article>
          <article class="paper rise"><p class="small muted">Jugando ahora</p><strong>${activeRooms.length}</strong></article>
          <article class="paper rise"><p class="small muted">Finalizadas</p><strong>${finishedRooms.length}</strong></article>
          <article class="paper rise"><p class="small muted">Participantes únicos</p><strong>${playerCount}</strong></article>
        </div>
        <section class="paper admin-section rise">
          <div class="admin-section-head">
            <p class="card-title">Salas y partidas</p>
            <span class="pill">${rooms.length} registros</span>
          </div>
          ${rooms.length ? `<div class="admin-table-wrap"><table class="admin-table">
            <thead><tr><th>Código</th><th>Estado</th><th>Modo</th><th>Ronda</th><th>Pregunta actual</th><th>Jugadores</th></tr></thead>
            <tbody>${rooms.map((room) => {
              const roomPlayers = players.filter((player) => player.room_id === room.id)
              return `<tr>
                <td><strong>${esc(room.code)}</strong></td>
                <td><span class="admin-status">${esc(statusLabel(room.status))}</span></td>
                <td>${esc(room.question_mode || room.mode || 'Sin modo')}</td>
                <td>${room.round || 0}</td>
                <td>${esc(room.question || 'Sin pregunta')}</td>
                <td>${roomPlayers.map((player) => esc(player.nickname)).join(', ') || 'Ninguno'}</td>
              </tr>`
            }).join('')}</tbody>
          </table></div>` : '<p class="notice">No hay salas registradas.</p>'}
        </section>
        <div class="admin-grid">
          <section class="paper admin-section rise">
            <p class="card-title">Participantes</p>
            ${players.length ? `<div class="admin-list">${players.map((player) => `
              <article class="admin-list-item">
                <strong>${esc(player.nickname)}</strong>
                <span>Jugador ${player.player_number}</span>
                ${player.is_host ? '<span class="pill">Anfitrión</span>' : ''}
              </article>`).join('')}</div>` : '<p class="notice">No hay participantes.</p>'}
          </section>
          <section class="paper admin-section rise">
            <p class="card-title">Votos</p>
            ${votes.length ? `<div class="admin-list">${votes.map((vote) => {
              const voter = players.find((player) => player.token === vote.voter_token)
              const target = players.find((player) => player.token === vote.target_token)
              const room = rooms.find((item) => item.id === vote.room_id)
              return `<article class="admin-list-item">
                <strong>${esc(voter?.nickname || 'Participante')}</strong>
                <span>votó por ${esc(target?.nickname || 'alguien')} · Sala ${esc(room?.code || '—')} · Ronda ${vote.round}</span>
              </article>`
            }).join('')}</div>` : '<p class="notice">No hay votos registrados.</p>'}
          </section>
          <section class="paper admin-section rise">
            <p class="card-title">Respuestas secretas</p>
            ${answers.length ? `<div class="admin-list">${answers.map((answer) => {
              const owner = players.find((player) => player.token === answer.owner_token)
              const room = rooms.find((item) => item.id === answer.room_id)
              return `<article class="admin-list-item">
                <strong>${esc(owner?.nickname || 'Participante')}</strong>
                <span>Sala ${esc(room?.code || '—')} · Ronda ${answer.round}</span>
                <p>${esc(answer.answer)}</p>
              </article>`
            }).join('')}</div>` : '<p class="notice">No hay respuestas secretas.</p>'}
          </section>
          <section class="paper admin-section rise">
            <p class="card-title">Banco de preguntas</p>
            ${questions.length ? `<div class="admin-list">${questions.map((question) => `
              <article class="admin-list-item">
                <strong>${esc(question.mode)}</strong>
                <p>${esc(question.text)}</p>
              </article>`).join('')}</div>` : '<p class="notice">No hay preguntas en el banco.</p>'}
          </section>
        </div>
      </main>
    </div>`
}
