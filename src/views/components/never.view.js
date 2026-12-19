import { esc } from '../../core/dom.js'

export function neverView({ room }) {
  return `
    <div class="paper-dark paper question-card rise">
      <p class="small" style="color:#aab8bd">Yo nunca nunca · ronda ${room.round}</p>
      <p class="question-text" style="margin-top:26px">${esc(room.question)}</p>
      <p class="small" style="color:#aab8bd;margin-top:26px">Quien sí haya hecho lo dicho puede levantar la mano o beber, según las reglas del grupo.</p>
    </div>`
}
