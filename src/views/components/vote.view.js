import { esc } from '../../core/dom.js'
import { VOTE_SECONDS } from '../../core/config.js'

export function voteView({ room, players, votes, me, selectedTarget, secondsLeft }) {
  const myVote = votes.find((v) => v.voter_token === me?.token)
  const votedFor = players.find((p) => p.token === myVote?.target_token)
  const pct = Math.max(0, Math.min(100, ((secondsLeft ?? VOTE_SECONDS) / VOTE_SECONDS) * 100))
  const canVote = room.status === 'jugando' && !room.reveal && !myVote && secondsLeft > 0

  return `
    <div class="paper question-card rise">
      <p class="small muted">Votación · ronda ${room.round}</p>
      <p class="question-text" style="margin-top:22px">${esc(room.question)}</p>
      <div class="timer-track" aria-hidden="true"><div class="timer-fill" style="width:${pct}%"></div></div>
      <p class="small muted tabular" role="timer">${secondsLeft} s · ${votes.length}/${players.length} votos</p>

      ${myVote ? `
        <p class="notice" style="margin-top:22px">Votaste por ${esc(votedFor?.nickname || 'alguien')}. Esperando a los demás…</p>` : `
        <form data-form="vote" style="margin-top:24px">
          <p class="small muted" style="margin-bottom:12px">Elige a alguien de la sala</p>
          <div class="choices">
            ${players.map((p) => `
              <button class="choice" type="button" data-action="pick-target" data-token="${esc(p.token)}" aria-pressed="${selectedTarget === p.token}">
                <span class="choice-index">${p.player_number}</span><span>${esc(p.nickname)}</span>
              </button>`).join('')}
          </div>
          <button class="btn btn-block" style="margin-top:20px" type="submit" ${!selectedTarget || !canVote ? 'disabled' : ''}>Enviar voto</button>
        </form>`}
      ${room.reveal ? '<p class="notice" style="margin-top:18px">Tiempo terminado. Mira los resultados.</p>' : ''}
    </div>`
}
