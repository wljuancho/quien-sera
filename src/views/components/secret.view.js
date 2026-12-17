import { esc } from '../../core/dom.js'

export function secretView({ room, players, me, draftAnswer }) {
  const target = players.find((p) => p.token === room.target_token)
  const targetName = target?.nickname || 'alguien'
  const isTarget = me?.token === room.target_token

  if (!isTarget) {
    return `
      <div class="paper question-card rise">
        <p class="small muted">Pregunta secreta · ronda ${room.round}</p>
        <p class="waiting-name" style="margin-top:26px">Le estamos preguntando a ${esc(targetName)}</p>
        <p class="muted" style="margin-top:18px">Solo ${esc(targetName)} ve la pregunta. Nadie más sabe qué le preguntamos ni qué nombre dijo.</p>
      </div>
      ${me?.is_host ? '<button class="btn btn-quiet mt-4" data-action="next">Siguiente ronda</button>' : ''}`
  }

  return `
    <div class="paper-dark paper question-card rise">
      <p class="small" style="color:#aab8bd">Solo tú ves esta pregunta · ronda ${room.round}</p>
      <p class="question-text" style="margin-top:26px">${esc(room.question)}</p>
      <form data-form="secret" class="stack" style="margin-top:32px">
        <label class="small" style="color:#aab8bd" for="secret-answer">¿Quién es? Escribe el nombre en voz alta y confirma aquí.</label>
        <input class="input" id="secret-answer" data-input="secret-answer" maxlength="24" placeholder="Nombre" value="${esc(draftAnswer)}" autocomplete="off" />
        <button class="btn btn-block" type="submit" ${draftAnswer?.trim() ? '' : 'disabled'}>Guardar y siguiente</button>
      </form>
      <p class="small" style="color:#aab8bd;margin-top:16px">Tu respuesta no aparece en la pantalla de nadie más.</p>
    </div>`
}
