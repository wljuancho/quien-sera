import { esc } from '../../core/dom.js'
import { MODE_HINT, MODE_LABEL, MODES } from '../../core/config.js'
import { playersView } from './players.view.js'

export function lobbyView({ room, players, me, selectedMode, neverSource, draftNeverQuestion, questionLimit, questions = [] }) {
  const isHost = Boolean(me?.is_host)

  return `
    <div class="split rise">
      <div>
        <h2>La sala está lista</h2>
        <p class="muted" style="margin-top:16px;max-width:36ch">Comparte este código. Cada persona entra con su propio celular y aparece aquí con su número.</p>
        <p class="code" style="margin-top:32px">${esc(room.code)}</p>
        <button class="btn mt-4" data-action="copy-code">Copiar código</button>
        <p class="small muted" style="margin-top:14px">${players.length} ${players.length === 1 ? 'jugador' : 'jugadores'} en la sala</p>
      </div>
      <div class="paper">
        <p class="card-title">Jugadores</p>
        ${playersView({ players, me })}
      </div>
    </div>

    ${isHost ? `
      <div class="paper" style="margin-top:28px">
        <p class="card-title">Elige el modo</p>
        <div class="modes">
          ${MODES.map((mode) => `
            <button class="mode-tab" data-action="select-mode" data-mode="${mode}" aria-pressed="${selectedMode === mode}">
              <strong>${esc(MODE_LABEL[mode])}</strong><span>${esc(MODE_HINT[mode])}</span>
            </button>`).join('')}
        </div>
        ${selectedMode === 'nunca_nunca' ? `
          <div class="paper" style="margin-top:20px">
            <p class="card-title">Preguntas de Yo nunca nunca</p>
            <div class="modes">
              <button class="mode-tab" type="button" data-action="select-never-source" data-source="bank" aria-pressed="${neverSource === 'bank'}">
                <strong>Banco incluido</strong><span>Usar preguntas moderadas ya preparadas.</span>
              </button>
              <button class="mode-tab" type="button" data-action="select-never-source" data-source="custom" aria-pressed="${neverSource === 'custom'}">
                <strong>Preguntas de la sala</strong><span>Todos pueden agregar sus propias preguntas.</span>
              </button>
            </div>
            ${neverSource === 'custom' ? `
              <p class="small muted" style="margin-top:16px">Preguntas recibidas: ${questions.filter((q) => q.room_id === room.id && q.mode === 'nunca_nunca').length}</p>
            ` : ''}
          </div>` : ''}
        <label class="stack" style="margin-top:20px">
          <span class="small muted">Limite de rondas (opcional)</span>
          <input class="input" type="number" min="1" max="100" data-input="question-limit" value="${esc(questionLimit)}" placeholder="Sin limite" />
        </label>
        <button class="btn btn-block" style="margin-top:22px" data-action="start" ${players.length < 2 ? 'disabled' : ''}>
          ${players.length < 2 ? 'Necesitas al menos 2 jugadores' : 'Empezar a jugar'}
        </button>
      </div>` : `
      <p class="notice" style="margin-top:28px">Esperando a que el anfitrión empiece la partida…</p>`}

    ${room.accepting_questions && neverSource === 'custom' ? `
      <form class="paper stack" data-form="never-question" style="margin-top:28px">
        <p class="card-title">Agrega una pregunta para Yo nunca nunca</p>
        <input class="input" data-input="never-question" maxlength="240" value="${esc(draftNeverQuestion)}" placeholder="Yo nunca nunca..." />
        <button class="btn btn-block" type="submit" ${draftNeverQuestion?.trim() ? '' : 'disabled'}>Agregar pregunta</button>
        <p class="small muted">El anfitrión cerrará las preguntas antes de empezar.</p>
      </form>` : ''}
  `
}
