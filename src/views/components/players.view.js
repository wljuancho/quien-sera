import { esc } from '../../core/dom.js'

export function playersView({ players = [], me }) {
  if (!players.length) return '<p class="muted">Todavía no hay jugadores.</p>'
  return `
    <ul class="players">
      ${players.map((p) => `
        <li class="player ${p.token === me?.token ? 'is-me' : ''}">
          <span class="player-index" aria-hidden="true">${p.player_number}</span>
          <span class="player-name">${esc(p.nickname)}</span>
          ${p.is_host ? '<span class="player-tag">anfitrión</span>' : ''}
          ${p.token === me?.token ? '<span class="player-tag">tú</span>' : ''}
        </li>`).join('')}
    </ul>`
}
