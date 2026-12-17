import { esc } from '../../core/dom.js'

export function secretView({ room, players, me }) {
  const target = players.find((p) => p.token === room.target_token)
  const targetName = target?.nickname || 'alguien'
  const isTarget = me?.token === room.target_token

  if (!isTarget) {
    return `
      <div class="paper question-card rise">
        <p class="small muted">Pregunta secreta · ronda ${room.round}</p>
        <p class="waiting-name" style="margin-top:26px">Le estamos preguntando a ${esc(targetName)}</p>
        <p class="muted" style="margin-top:18px">Solo ${esc(targetName)} ve la pregunta. El jugador responde en voz alta y el anfitrión puede saltar cuando termine.</p>
      </div>`
  }

  return `
    <div class="paper-dark paper question-card rise">
      <p class="small" style="color:#aab8bd">Solo tú ves esta pregunta · ronda ${room.round}</p>
      <p class="question-text" style="margin-top:26px">${esc(room.question)}</p>
      <p class="small" style="color:#aab8bd;margin-top:28px">Di tu respuesta en voz alta. Nadie más verá esta pregunta ni podrá verla en su celular.</p>
    </div>`
}
