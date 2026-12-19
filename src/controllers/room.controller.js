import { store } from '../core/app-state.js'
import { mount, on, copyText } from '../core/dom.js'
import { MODE_LABEL, SWITCH_PHRASE, VOTE_SECONDS } from '../core/config.js'
import { roomView } from '../views/room.view.js'
import { roomModel } from '../models/room.model.js'
import { playerModel } from '../models/player.model.js'
import { voteModel } from '../models/vote.model.js'
import { secretAnswerModel } from '../models/secretAnswer.model.js'
import { questionModel } from '../models/question.model.js'
import { gameService } from '../services/game.service.js'
import { identityService } from '../services/identity.service.js'
import { voiceService } from '../services/voice.service.js'
import { errorMessage, joinRoom } from '../services/room-entry.service.js'
import { roundModel } from '../models/round.model.js'

const render = () => mount(roomView(store.get()))
let usedIds = []
let bannerTimer = null

function flashBanner(message) {
  store.set({ banner: message })
  clearTimeout(bannerTimer)
  bannerTimer = setTimeout(() => store.set({ banner: '' }), 2800)
}

export const roomController = {
  listeners: [],
  unsubscribe: null,
  realtimeOff: null,
  clock: null,
  hostClock: null,
  syncTimer: null,
  visibilityHandler: null,
  refreshing: false,
  refreshQueued: false,
  code: '',

  async refresh() {
    if (this.refreshing) {
      this.refreshQueued = true
      return
    }
    this.refreshing = true
    const { code } = store.get()
    const previous = store.get()
    const preserveUi = {
      selectedTarget: previous.selectedTarget,
      selectedSecretTargets: previous.selectedSecretTargets,
      draftNeverQuestion: previous.draftNeverQuestion,
      draftAnswer: previous.draftAnswer,
      command: previous.command,
      banner: previous.banner,
      error: previous.error,
    }
    const { data: room, error } = await roomModel.byCode(code)
    if (error || !room) {
      store.set({ room: null, error: error ? errorMessage(error) : 'No existe esa sala.' })
      this.refreshing = false
      if (this.refreshQueued) {
        this.refreshQueued = false
        queueMicrotask(() => this.refresh())
      }
      return
    }

    const [{ data: players }, { data: questions }, { data: rounds }] = await Promise.all([
      playerModel.list(room.id),
      questionModel.list(room.id),
      roundModel.list(room.id),
    ])

    const token = identityService.tokenFor(code)
    const me = players?.find((p) => p.token === token) || null
    const { data: votes } = await voteModel.list(room.id, room.round)
    const { data: secretAnswer } = me
      ? await secretAnswerModel.mine(room.id, room.round, token)
      : { data: null }

    const nextData = {
      room,
      players: players || [],
      questions: questions || [],
      votes: votes || [],
      secretAnswer: secretAnswer || null,
      me,
      selectedMode: store.get().selectedMode || room.mode,
      neverSource: room.never_source || 'bank',
      rounds: rounds || [],
      questionLimit: room.question_limit ?? '',
      error: '',
      ...preserveUi,
    }
    const current = store.get()
    const relevantKeys = ['room', 'players', 'questions', 'votes', 'rounds', 'secretAnswer', 'me']
    const changed = relevantKeys.some((key) =>
      JSON.stringify(current[key]) !== JSON.stringify(nextData[key]),
    )
    if (changed) store.set(nextData)
    if (Array.isArray(room.used_question_ids)) usedIds = room.used_question_ids
    this.refreshing = false
    if (this.refreshQueued) {
      this.refreshQueued = false
      queueMicrotask(() => this.refresh())
    }
  },

  async startRound(mode) {
    const state = store.get()
    if (!state.room || !state.me?.is_host) return

    if (state.room.question_limit && state.room.round >= state.room.question_limit) {
      await this.finishGame()
      return
    }

    const effective = gameService.effectiveMode(mode)
    const question = gameService.pickQuestion(
      state.questions,
      effective,
      usedIds,
      state.room.id,
      effective === 'nunca_nunca' && state.room.never_source === 'custom',
    )
    if (!question) return store.set({ error: 'No hay preguntas para ese modo.' })
    if (!usedIds.includes(question.id)) usedIds.push(question.id)

    const target = effective === 'secreto'
      ? gameService.pickSecretTarget(state.players, state.rounds)
      : null
    const deadline = effective === 'votacion'
      ? new Date(Date.now() + VOTE_SECONDS * 1000).toISOString()
      : null

    const { error } = await roomModel.update(state.room.id, {
      status: 'jugando',
      round: state.room.round + 1,
      question: effective === 'nunca_nunca' ? `Yo nunca nunca ${question.text.replace(/^Yo nunca nunca\s*/i, '')}` : question.text,
      question_mode: effective,
      target_token: target,
      deadline,
      reveal: false,
      used_question_ids: [...new Set([...(state.room.used_question_ids || []), question.id])],
    }, state.me.token)
    if (error) store.set({ error: errorMessage(error) })
    else {
      await roundModel.record({
        room_id: state.room.id,
        actor_token: state.me.token,
        round: state.room.round + 1,
        mode: effective,
        question_id: question.id,
        question: effective === 'nunca_nunca'
          ? `Yo nunca nunca ${question.text.replace(/^Yo nunca nunca\s*/i, '')}`
          : question.text,
        target_token: target,
      })
      await this.refresh()
    }
  },

  async applyMode(mode) {
    const state = store.get()
    if (!state.room) return
    if (state.room.status === 'lobby') {
      store.set({ selectedMode: mode })
      return
    }
    if (!state.me?.is_host) return
    const { error } = await roomModel.update(state.room.id, { mode }, state.me.token)
    if (error) return store.set({ error: errorMessage(error) })
    await this.startRound(mode)
  },

  async next() {
    const state = store.get()
    if (!state.room) return
    if (!state.me?.is_host) return
    if (state.room.question_limit && state.room.round >= state.room.question_limit) {
      await this.finishGame()
      return
    }
    if (state.room.question_mode === 'votacion' && !state.room.reveal) {
      const { error } = await roomModel.update(state.room.id, { reveal: true, status: 'resultados' }, state.me.token)
      if (error) store.set({ error: errorMessage(error) })
      else await this.refresh()
    } else {
      await this.startRound(state.room.mode)
    }
  },

  async switchMode() {
    const state = store.get()
    if (!state.me?.is_host || !state.room) return
    const nextMode = gameService.nextMode(state.room.mode)
    await this.applyMode(nextMode)
    flashBanner(`Modo cambiado: ${MODE_LABEL[nextMode]}`)
  },

  async setNeverSource(source) {
    const state = store.get()
    if (!state.me?.is_host || !state.room) return
    if (!['bank', 'custom'].includes(source)) return
    const { error } = await roomModel.update(state.room.id, {
      never_source: source,
      accepting_questions: source === 'custom',
    }, state.me.token)
    if (error) store.set({ error: errorMessage(error) })
  },

  async setQuestionLimit(value) {
    const state = store.get()
    if (!state.me?.is_host || !state.room) return
    const parsed = String(value).trim() ? Number.parseInt(value, 10) : null
    const questionLimit = parsed && parsed > 0 ? parsed : null
    const { error } = await roomModel.update(state.room.id, { question_limit: questionLimit }, state.me.token)
    if (error) store.set({ error: errorMessage(error) })
  },

  async submitNeverQuestion() {
    const state = store.get()
    if (!state.room || state.room.status !== 'lobby') return
    if (!state.room.accepting_questions || state.room.never_source !== 'custom') return
    const text = String(state.draftNeverQuestion || '').trim()
    if (text.length < 3) return store.set({ error: 'Escribe una pregunta de al menos 3 caracteres.' })
    if (text.length > 240) return store.set({ error: 'La pregunta puede tener máximo 240 caracteres.' })
    const { error } = await questionModel.create({
      room_id: state.room.id,
      actor_token: state.me.token,
      text,
      mode: 'nunca_nunca',
    })
    if (error) store.set({ error: errorMessage(error) })
    else store.set({ draftNeverQuestion: '', banner: 'Pregunta agregada' })
  },

  async finishGame() {
    const state = store.get()
    if (!state.room || !state.me?.is_host) return
    const { error } = await roomModel.update(state.room.id, {
      status: 'finalizada',
      accepting_questions: false,
      finished_at: new Date().toISOString(),
    }, state.me.token)
    if (error) store.set({ error: errorMessage(error) })
  },

  async restartWithMode(mode) {
    const state = store.get()
    if (!state.room || !state.me?.is_host) return
    if (!['secreto', 'votacion', 'nunca_nunca', 'mixto'].includes(mode)) return
    const { error } = await roomModel.restart(state.room.id, mode, state.me.token)
    if (error) return store.set({ error: errorMessage(error) })
    store.set({
      selectedMode: mode,
      banner: `Nueva partida preparada: ${MODE_LABEL[mode]}`,
    })
    await this.refresh()
  },

  async activate(code) {
    this.code = code
    usedIds = []
    store.set({
      view: 'room', code, room: null, players: [], questions: [], votes: [],
      secretAnswer: null, me: null, selectedMode: 'mixto', command: '',
      draftAnswer: '', selectedTarget: '', banner: '', error: '',
      selectedSecretTargets: [],
      listening: false, voiceSupported: voiceService.supported(),
      nickname: identityService.nickname(),
    })
    render()
    this.unsubscribe = store.subscribe(render)

    const app = document.getElementById('app')
    this.listeners.push(
      on(app, 'input', '[data-input]', (el) => {
        const key = el.dataset.input
        const map = {
          'never-question': 'draftNeverQuestion',
          'question-limit': 'questionLimit',
          command: 'command',
          nickname: 'nickname',
        }
        if (map[key]) store.set({ [map[key]]: el.value }, true)
      }),
      on(app, 'click', '[data-action="copy-code"]', async () => {
        await copyText(store.get().code)
        flashBanner('Código copiado')
      }),
      on(app, 'click', '[data-action="select-mode"]', (el) => this.applyMode(el.dataset.mode)),
      on(app, 'click', '[data-action="select-never-source"]', (el) => this.setNeverSource(el.dataset.source)),
      on(app, 'click', '[data-action="finish"]', () => this.finishGame()),
      on(app, 'click', '[data-action="restart-mode"]', (el) => this.restartWithMode(el.dataset.mode)),
      on(app, 'change', '[data-input="question-limit"]', (el) => this.setQuestionLimit(el.value)),
      on(app, 'click', '[data-action="start"]', async () => {
        const state = store.get()
        const mode = state.selectedMode
        const limit = state.questionLimit ? Number.parseInt(state.questionLimit, 10) : null
        const { error } = await roomModel.update(state.room.id, {
          mode,
          question_limit: limit && limit > 0 ? limit : null,
          accepting_questions: false,
        }, state.me.token)
        if (error) return store.set({ error: errorMessage(error) })
        await this.startRound(mode)
      }),
      on(app, 'click', '[data-action="next"]', () => this.next()),
      on(app, 'click', '[data-action="pick-target"]', (el) => {
        store.set({ selectedTarget: el.dataset.token })
      }),
      on(app, 'click', '[data-action="pick-secret-target"]', (el) => {
        const token = el.dataset.token
        const current = store.get().selectedSecretTargets || []
        const exists = current.includes(token)
        const next = exists
          ? current.filter((item) => item !== token)
          : [...current, token]
        store.set({ selectedSecretTargets: next })
      }),
      on(app, 'submit', '[data-form="secret-vote"]', async (el, event) => {
        event.preventDefault()
        const state = store.get()
        const targetTokens = state.selectedSecretTargets || []
        if (!targetTokens.length) return
        const { error } = await voteModel.submitSecret({
          room_id: state.room.id,
          round: state.room.round,
          voter_token: state.me.token,
          target_tokens: targetTokens,
        })
        if (error) store.set({ error: errorMessage(error) })
        else {
          store.set({ selectedSecretTargets: [], banner: 'Voto secreto enviado' })
          await this.refresh()
        }
      }),
      on(app, 'submit', '[data-form="vote"]', async (el, event) => {
        event.preventDefault()
        const state = store.get()
        if (!state.selectedTarget) return
        const { error } = await voteModel.submit({
          room_id: state.room.id,
          round: state.room.round,
          voter_token: state.me.token,
          target_token: state.selectedTarget,
        })
        if (error) return store.set({ error: errorMessage(error) })
        store.set({ selectedTarget: '' })
        await this.refresh()
      }),
      on(app, 'submit', '[data-form="command"]', (el, event) => {
        event.preventDefault()
        if (gameService.isSwitchPhrase(store.get().command)) this.switchMode()
        else store.set({ error: `Escribe exactamente: ${SWITCH_PHRASE}` })
      }),
      on(app, 'submit', '[data-form="never-question"]', (el, event) => {
        event.preventDefault()
        this.submitNeverQuestion()
      }),
      on(app, 'submit', '[data-form="join-room"]', async (el, event) => {
        event.preventDefault()
        const result = await joinRoom(store.get().code, store.get().nickname)
        if (result.error) store.set({ error: result.error })
        else await this.refresh()
      }),
      on(app, 'click', '[data-action="mic"]', () => {
        const state = store.get()
        if (voiceService.listening) {
          voiceService.stop()
          store.set({ listening: false })
          return
        }
        const started = voiceService.start(
          () => this.switchMode(),
          () => store.set({ listening: false }),
        )
        store.set({ listening: started })
      }),
    )

    await this.refresh()
    const room = store.get().room
    if (room) this.realtimeOff = roomModel.subscribe(room.id, identityService.tokenFor(code), () => this.refresh())

    this.syncTimer = setInterval(() => {
      if (document.visibilityState === 'visible') this.refresh()
    }, 2000)

    this.visibilityHandler = () => {
      if (document.visibilityState === 'visible') this.refresh()
    }
    document.addEventListener('visibilitychange', this.visibilityHandler)
    window.addEventListener('online', this.visibilityHandler)

    this.clock = setInterval(() => {
      const state = store.get()
      const secondsLeft = gameService.secondsLeft(state.room)
      store.set({ now: Date.now(), secondsLeft }, true)
      const timer = document.querySelector('[data-timer]')
      if (timer && state.room) {
        timer.textContent = `${secondsLeft} s · ${state.votes.length}/${state.players.length} votos`
      }
      const fill = document.querySelector('.timer-fill')
      if (fill) fill.style.width = `${Math.max(0, Math.min(100, (secondsLeft / VOTE_SECONDS) * 100))}%`
    }, 300)

    this.hostClock = setInterval(async () => {
      const state = store.get()
      if (!state.me?.is_host || !state.room) return
      if (gameService.isRevealDue(state.room, state.players, state.votes)) {
        const { error } = await roomModel.update(state.room.id, { reveal: true, status: 'resultados' }, state.me.token)
        if (error) store.set({ error: errorMessage(error) })
      }
    }, 1000)
  },

  deactivate() {
    this.unsubscribe?.()
    this.listeners.forEach((off) => off())
    this.listeners = []
    this.realtimeOff?.()
    clearInterval(this.clock)
    clearInterval(this.hostClock)
    clearInterval(this.syncTimer)
    if (this.visibilityHandler) {
      document.removeEventListener('visibilitychange', this.visibilityHandler)
      window.removeEventListener('online', this.visibilityHandler)
    }
    clearTimeout(bannerTimer)
    voiceService.stop()
  },
}
