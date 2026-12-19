import { esc } from '../../core/dom.js'

export function adminRoundsModalView({ room, rounds = [], votes = [], players = [], modal = 'never' }) {
  const roomRounds = rounds.filter((round) => round.room_id === room.id)
  const roundsShown = modal === 'never'
    ? roomRounds.filter((round) => round.mode === 'nunca_nunca')
    : roomRounds.filter((round) => round.mode === 'votacion' || round.mode === 'secreto')

  return `
    <div class="admin-modal-backdrop" role="presentation">
      <section class="admin-modal paper" role="dialog" aria-modal="true" aria-labelledby="round-modal-title">
        <button class="admin-modal-close" type="button" data-action="admin-close-modal" aria-label="Cerrar">×</button>
        <p class="card-title">Sala ${esc(room.code)}</p>
        <h2 id="round-modal-title">${modal === 'never' ? 'Preguntas Yo nunca nunca' : 'Preguntas y votos'}</h2>
        <div class="admin-round-list">
          ${roundsShown.map((round) => {
            const roundVotes = votes.filter((vote) => vote.room_id === room.id && vote.round === round.round)
            return `
              <article class="admin-round-item">
                <div>
                  <span class="pill">Ronda ${round.round}</span>
                  <strong>${esc(round.mode === 'nunca_nunca' ? 'Yo nunca nunca' : round.mode === 'secreto' ? 'Pregunta secreta' : 'Votación')}</strong>
                </div>
                <p>${esc(round.question || 'Sin pregunta registrada')}</p>
                ${roundVotes.length ? `
                  <div class="admin-vote-list">${roundVotes.map((vote) => {
                    const voter = players.find((player) => player.token === vote.voter_token)
                    const target = players.find((player) => player.token === vote.target_token)
                    return `<span>${esc(voter?.nickname || 'Participante')} → ${esc(target?.nickname || 'alguien')}</span>`
                  }).join('')}</div>` : '<small class="muted">Sin votos registrados.</small>'}
              </article>`
          }).join('') || '<p class="notice">Sin rondas registradas.</p>'}
        </div>
      </section>
    </div>`
}
