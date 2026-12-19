import { esc } from '../../core/dom.js'

function statusLabel(status) {
  return status === 'jugando' ? 'En juego'
    : status === 'lobby' ? 'En sala'
      : status === 'resultados' ? 'Mostrando resultados'
        : status === 'finalizada' ? 'Finalizada'
          : status || 'Sin estado'
}

export function adminRoomsView({ rooms = [], players = [], selectedRoomId = '', rounds = [], votes = [] }) {
  const selected = rooms.find((room) => room.id === selectedRoomId)

  return `
    <div class="admin-content-heading">
      <div><p class="card-title">Salas</p><h1>Partidas registradas</h1></div>
      <span class="pill">${rooms.length} salas</span>
    </div>
    <div class="admin-room-grid">
      ${rooms.map((room) => {
        const roomPlayers = players.filter((player) => player.room_id === room.id)
        const host = roomPlayers.find((player) => player.is_host)
        return `
          <article class="paper admin-room-card">
            <button class="admin-room-open" type="button" data-action="admin-open-room" data-room-id="${esc(room.id)}">
              <div class="admin-room-card-head">
                <strong>${esc(room.code)}</strong>
                <span class="admin-status">${esc(statusLabel(room.status))}</span>
              </div>
              <p>Creador: ${esc(host?.nickname || 'Sin anfitrión')}</p>
              <p>${roomPlayers.length} participante${roomPlayers.length === 1 ? '' : 's'} · Ronda ${room.round || 0}</p>
              <small>${esc(room.created_at ? new Date(room.created_at).toLocaleString() : 'Sin fecha')}</small>
            </button>
            <div class="admin-room-actions">
              ${room.status !== 'finalizada' ? `<button class="btn btn-quiet" type="button" data-action="admin-finish-room" data-room-id="${esc(room.id)}">Finalizar</button>` : ''}
              <button class="btn btn-quiet admin-danger" type="button" data-action="admin-delete-room" data-room-id="${esc(room.id)}">Eliminar sala</button>
            </div>
          </article>`
      }).join('') || '<p class="notice">No hay salas registradas.</p>'}
    </div>
    ${selected ? adminRoomModalView({ room: selected, players, rounds, votes }) : ''}`
}

export function adminRoomModalView({ room, players = [], rounds = [], votes = [] }) {
  const roomPlayers = players.filter((player) => player.room_id === room.id)
  const host = roomPlayers.find((player) => player.is_host)
  const roomRounds = rounds.filter((round) => round.room_id === room.id)
  const neverRounds = roomRounds.filter((round) => round.mode === 'nunca_nunca')
  const voteRounds = roomRounds.filter((round) => round.mode === 'votacion')

  return `
    <div class="admin-modal-backdrop" role="presentation">
      <section class="admin-modal paper" role="dialog" aria-modal="true" aria-labelledby="room-modal-title">
        <button class="admin-modal-close" type="button" data-action="admin-close-modal" aria-label="Cerrar">×</button>
        <p class="card-title">Sala ${esc(room.code)}</p>
        <h2 id="room-modal-title">${esc(host?.nickname || 'Sin anfitrión')} creó esta sala</h2>
        <p class="muted small">Creada: ${esc(room.created_at ? new Date(room.created_at).toLocaleString() : 'Sin fecha')}</p>
        <p class="muted small">Modo actual: ${esc(room.question_mode || room.mode || 'Sin modo')} · Estado: ${esc(statusLabel(room.status))}</p>
        <div class="admin-modal-grid">
          <div>
            <h3>Jugadores</h3>
            <div class="admin-list">${roomPlayers.map((player) => `
              <article class="admin-list-item">
                <strong>${esc(player.nickname)}</strong>
                <span>${player.is_host ? 'Anfitrión' : `Jugador ${player.player_number}`}</span>
              </article>`).join('') || '<p class="notice">Sin jugadores.</p>'}</div>
          </div>
          <div>
            <h3>Rondas registradas</h3>
            <div class="admin-modal-cards">
              <button class="mode-tab" type="button" data-action="admin-open-round-modal" data-modal="never" data-room-id="${esc(room.id)}">
                <strong>Yo nunca nunca</strong><span>${neverRounds.length} pregunta${neverRounds.length === 1 ? '' : 's'}</span>
              </button>
              <button class="mode-tab" type="button" data-action="admin-open-round-modal" data-modal="votes" data-room-id="${esc(room.id)}">
                <strong>Votos</strong><span>${voteRounds.length} ronda${voteRounds.length === 1 ? '' : 's'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>`
}
