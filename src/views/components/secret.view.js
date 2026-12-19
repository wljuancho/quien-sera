import { esc } from '../../core/dom.js'

export function secretView({ room, players, me, votes = [], selectedSecretTargets = [] }) {
  const target = players.find((p) => p.token === room.target_token)
  const targetName = target?.nickname || 'alguien'
  const isTarget = me?.token === room.target_token
  const secretVotes = votes.filter((vote) => vote.mode === 'secreto' && vote.round === room.round)
  const submittedVoterTokens = [...new Set(secretVotes.map((vote) => vote.voter_token))]
  const submittedVoters = players.filter((player) => submittedVoterTokens.includes(player.token))

  if (!isTarget) {
    return `
      <div class="paper question-card rise">
        <p class="small muted">Pregunta secreta · ronda ${room.round}</p>
        <p class="waiting-name" style="margin-top:26px">Le estamos preguntando a ${esc(targetName)}</p>
        ${submittedVoters.length ? `
          <div class="secret-vote-status" style="margin-top:18px">
            ${submittedVoters.map((player) => {
              const chosen = secretVotes
                .filter((vote) => vote.voter_token === player.token)
                .map((vote) => players.find((item) => item.token === vote.target_token)?.nickname)
                .filter(Boolean)
              return `<p class="notice">${esc(player.nickname)} votó por ${esc(chosen.join(' y '))}</p>`
            }).join('')}
          </div>` : `<p class="muted" style="margin-top:18px">Solo ${esc(targetName)} ve la pregunta. Esperando su selección.</p>`}
      </div>`
  }

  return `
    <div class="paper-dark paper question-card rise">
      <p class="small" style="color:#aab8bd">Solo tú ves esta pregunta · ronda ${room.round}</p>
      <p class="question-text" style="margin-top:26px">${esc(room.question)}</p>
      ${secretVotes.some((vote) => vote.voter_token === me.token) ? `
        <p class="notice" style="margin-top:24px">Tu selección ya fue enviada.</p>` : `
        <form data-form="secret-vote" style="margin-top:24px">
          <p class="small" style="color:#aab8bd;margin-bottom:12px">Elige una, varias o todas las personas</p>
          <div class="choices">${players.map((player) => `
            <button class="choice" type="button" data-action="pick-secret-target" data-token="${esc(player.token)}" aria-pressed="${selectedSecretTargets.includes(player.token)}">
              <span class="choice-index">${player.player_number}</span><span>${esc(player.nickname)}</span>
            </button>`).join('')}</div>
          <button class="btn btn-block" style="margin-top:20px" type="submit" ${selectedSecretTargets.length ? '' : 'disabled'}>Enviar selección</button>
        </form>`}
    </div>`
}
