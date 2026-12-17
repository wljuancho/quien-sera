import { esc } from '../core/dom.js'
import { MODE_HINT, MODE_LABEL, MODES, SWITCH_PHRASE } from '../core/config.js'
import { header, footer, mark } from './shared.view.js'
import { lobbyView } from './components/lobby.view.js'
import { secretView } from './components/secret.view.js'
import { voteView } from './components/vote.view.js'
import { resultsView } from './components/results.view.js'
import { neverView } from './components/never.view.js'

function hostControls({ me, room, selectedMode, command, listening, voiceSupported }) {
  if (!me?.is_host || !room) return ''
  return `
    <aside class="paper" style="margin-top:28px">
      <p class="card-title">Controles del anfitrión</p>
      <div class="modes">
        ${MODES.map((mode) => `
          <button class="mode-tab" data-action="select-mode" data-mode="${mode}" aria-pressed="${selectedMode === mode}">
            <strong>${esc(MODE_LABEL[mode])}</strong><span>${esc(MODE_HINT[mode])}</span>
          </button>`).join('')}
      </div>
      ${room.status !== 'lobby' ? `
        <label class="stack" style="margin-top:16px">
          <span class="small muted">Limite de rondas (opcional)</span>
          <input class="input" type="number" min="1" max="100" data-input="question-limit" value="${esc(room.question_limit ?? '')}" placeholder="Sin limite" />
        </label>
        <div class="field-row" style="margin-top:12px">
          <button class="btn" type="button" data-action="next">Saltar ronda</button>
          <button class="btn btn-quiet" type="button" data-action="finish">Finalizar partida</button>
        </div>` : ''}
      <form data-form="command" class="field-row" style="margin-top:20px">
        <input class="input" data-input="command" placeholder="${esc(SWITCH_PHRASE)}" value="${esc(command)}" aria-label="Frase para cambiar de modo" />
        <button class="btn" type="submit">Cambiar</button>
      </form>
      ${voiceSupported ? `<button class="btn btn-outline btn-block" style="margin-top:12px" data-action="mic" aria-pressed="${listening}">${listening ? 'Escuchando… pulsa para parar' : 'Usar la voz para cambiar de modo'}</button>` : ''}
      <p class="small muted" style="margin-top:12px">Di o escribe «${esc(SWITCH_PHRASE)}» para saltar a otro modo al instante.</p>
    </aside>`
}

function joinGate({ code, nickname, error }) {
  return `
    <div class="paper rise" style="max-width:560px;margin-top:36px">
      <p class="card-title">Entrar a la sala ${esc(code)}</p>
      <form data-form="join-room" class="stack">
        <label class="small muted" for="room-nick">Tu nombre</label>
        <input class="input" id="room-nick" data-input="nickname" maxlength="24" value="${esc(nickname)}" placeholder="Tu nombre" />
        <button class="btn btn-block" type="submit">Unirme</button>
      </form>
      ${error ? `<p class="error" style="margin-top:16px" role="alert">${esc(error)}</p>` : ''}
    </div>`
}

export function roomView(state) {
  const {
    code, room, players = [], me, votes = [], questions = [], error, banner,
    selectedMode, command, draftAnswer, draftNeverQuestion = '', selectedTarget, secondsLeft, listening,
    voiceSupported, nickname = '', usedIds = [],
  } = state

  let content = ''
  if (!room) {
    content = error
      ? `<p class="error rise" role="alert">${esc(error)}</p><a class="btn btn-quiet mt-4" href="#/">Volver al inicio</a>`
      : '<p class="muted rise">Cargando la sala…</p>'
  } else if (!me) {
    content = joinGate({ code, nickname, error })
  } else if (room.status === 'lobby') {
    content = lobbyView({
      room,
      players,
      me,
      selectedMode,
      neverSource: room.never_source || 'bank',
      draftNeverQuestion,
      questionLimit: room.question_limit ?? '',
      questions,
    })
  } else if (room.status === 'resultados') {
    content = resultsView({ room, players, votes, me })
  } else if (room.status === 'finalizada') {
    content = `
      <div class="paper rise">
        <p class="card-title">Partida finalizada</p>
        <h2 style="margin-top:16px">Se completaron ${room.round} ${room.round === 1 ? 'ronda' : 'rondas'}</h2>
      </div>`
  } else if (room.question_mode === 'secreto') {
    content = secretView({ room, players, me, draftAnswer })
  } else if (room.question_mode === 'nunca_nunca') {
    content = neverView({ room })
  } else {
    content = voteView({ room, players, votes, me, selectedTarget, secondsLeft })
  }

  return `
    ${header({ code, isHost: Boolean(me?.is_host) })}
    <main class="shell" style="padding-bottom:clamp(56px,8vw,110px)">
      ${banner ? `<div class="banner" role="status">${esc(banner)}</div>` : ''}
      <div style="margin-top:28px">${content}</div>
      ${hostControls({ me, room, selectedMode, command, listening, voiceSupported })}
    </main>
    ${footer()}`
}
