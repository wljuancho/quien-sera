import { esc } from '../../core/dom.js'

export function adminPlayersView({ rooms = [], players = [], selectedRoomId = '', selectedPlayerToken = '', rounds = [], votes = [] }) {
  const selectedRoom = rooms.find((room) => room.id === selectedRoomId)
  const roomPlayers = selectedRoom ? players.filter((player) => player.room_id === selectedRoom.id) : []
  const selectedPlayer = roomPlayers.find((player) => player.token === selectedPlayerToken)

  return `
    <div class="admin-content-heading">
      <div><p class="card-title">Jugadores</p><h1>Participantes por sala</h1></div>
      <span class="pill">${players.length} participantes</span>
    </div>
    ${selectedPlayer ? adminPlayerModalView({ room: selectedRoom, player: selectedPlayer, rounds, votes, players }) : `
      ${selectedRoom ? `
        <section class="paper admin-player-room">
          <p class="card-title">Sala ${esc(selectedRoom.code)}</p>
          <p class="muted small">Creada: ${esc(selectedRoom.created_at ? new Date(selectedRoom.created_at).toLocaleString() : 'Sin fecha')}</p>
          <div class="admin-player-grid">${roomPlayers.map((player) => `
            <button class="admin-player-card" type="button" data-action="admin-open-player" data-player-token="${esc(player.token)}" data-room-id="${esc(selectedRoom.id)}">
              <strong>${esc(player.nickname)}</strong>
              <span>${player.is_host ? 'Anfitrión' : `Jugador ${player.player_number}`}</span>
            </button>`).join('') || '<p class="notice">Sin jugadores.</p>'}</div>
        </section>` : `
        <div class="admin-room-grid">${rooms.map((room) => {
          const roomPlayers = players.filter((player) => player.room_id === room.id)
          const host = roomPlayers.find((player) => player.is_host)
          return `<button class="paper admin-room-card admin-room-open" type="button" data-action="admin-open-player-room" data-room-id="${esc(room.id)}">
            <strong>${esc(room.code)}</strong>
            <p>Creador: ${esc(host?.nickname || 'Sin anfitrión')}</p>
            <p>${roomPlayers.length} jugadores</p>
            <small>${esc(room.created_at ? new Date(room.created_at).toLocaleString() : 'Sin fecha')}</small>
          </button>`
        }).join('') || '<p class="notice">No hay salas.</p>'}</div>`}`
    }`
}

export function adminPlayerModalView({ room, player, rounds = [], votes = [], players = [] }) {
  const playerRounds = rounds.filter((round) => round.target_token === player.token)
  const playerVotes = votes.filter((vote) => vote.voter_token === player.token)
  return `
    <div class="admin-modal-backdrop" role="presentation">
      <section class="admin-modal paper" role="dialog" aria-modal="true" aria-labelledby="player-modal-title">
        <button class="admin-modal-close" type="button" data-action="admin-close-player-modal" aria-label="Cerrar">×</button>
        <p class="card-title">Jugador</p>
        <h2 id="player-modal-title">${esc(player.nickname)}</h2>
        <p class="muted small">Sala ${esc(room?.code || '—')} · ${player.is_host ? 'Anfitrión' : `Jugador ${player.player_number}`}</p>
        <div class="admin-modal-grid">
          <section>
            <h3>Preguntas secretas recibidas</h3>
            ${playerRounds.length ? playerRounds.map((round) => `<article class="admin-list-item"><strong>Ronda ${round.round}</strong><p>${esc(round.question)}</p></article>`).join('') : '<p class="notice">Sin preguntas secretas registradas.</p>'}
          </section>
          <section>
            <h3>Votos emitidos</h3>
            ${playerVotes.length ? playerVotes.map((vote) => {
              const target = players.find((item) => item.token === vote.target_token)
              const round = rounds.find((item) => item.room_id === room?.id && item.round === vote.round)
              return `<article class="admin-list-item"><strong>Ronda ${vote.round}</strong><p>Votó por ${esc(target?.nickname || 'alguien')}</p><small>${esc(round?.question || 'Sin pregunta registrada')}</small></article>`
            }).join('') : '<p class="notice">Sin votos registrados.</p>'}
          </section>
        </div>
      </section>
    </div>`
}
