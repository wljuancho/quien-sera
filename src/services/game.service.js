import { CODE_CHARS, SWITCH_PHRASE, VOTE_SECONDS } from '../core/config.js'

export const gameService = {
  makeCode() {
    let code = ''
    const bytes = new Uint32Array(6)
    crypto.getRandomValues(bytes)
    for (const value of bytes) code += CODE_CHARS[value % CODE_CHARS.length]
    return code
  },

  effectiveMode(roomMode) {
    if (roomMode !== 'mixto') return roomMode
    const modes = ['secreto', 'votacion', 'nunca_nunca']
    return modes[crypto.getRandomValues(new Uint32Array(1))[0] % modes.length]
  },

  pickQuestion(questions, mode, usedIds = [], roomId = null, customOnly = false) {
    const matches = questions.filter((q) => {
      if (q.mode !== mode) return false
      if (customOnly) return q.room_id === roomId
      if (mode === 'nunca_nunca' && roomId) return q.room_id == null
      return true
    })
    const pool = matches.filter((q) => !usedIds.includes(q.id))
    if (!pool.length) return null
    return pool[crypto.getRandomValues(new Uint32Array(1))[0] % pool.length]
  },

  pickSecretTarget(players, rounds = []) {
    if (!players.length) return null
    const counts = new Map(players.map((player) => [player.token, 0]))
    rounds
      .filter((round) => round.mode === 'secreto')
      .forEach((round) => {
        if (counts.has(round.target_token)) {
          counts.set(round.target_token, counts.get(round.target_token) + 1)
        }
      })
    const minimum = Math.min(...counts.values())
    const leastUsed = players.filter((player) => counts.get(player.token) === minimum)
    return leastUsed[crypto.getRandomValues(new Uint32Array(1))[0] % leastUsed.length]?.token || null
  },

  tally(votes, players) {
    return players
      .map((player) => {
        const count = votes.filter((vote) => vote.target_token === player.token).length
        return { player, count, pct: votes.length ? Math.round((count / votes.length) * 100) : 0 }
      })
      .sort((a, b) => b.count - a.count || a.player.player_number - b.player.player_number)
  },

  isRevealDue(room, players, votes, now = Date.now()) {
    if (!room || room.status !== 'jugando' || room.reveal || room.question_mode !== 'votacion') return false
    if (!room.deadline) return false
    if (now >= new Date(room.deadline).getTime()) return true
    return players.length > 0 && votes.length >= players.length
  },

  secondsLeft(room, now = Date.now()) {
    if (!room?.deadline) return VOTE_SECONDS
    return Math.max(0, Math.ceil((new Date(room.deadline).getTime() - now) / 1000))
  },

  normalize(text) {
    return String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  },

  isSwitchPhrase(text) {
    return this.normalize(text) === this.normalize(SWITCH_PHRASE)
  },

  nextMode(mode) {
    const order = ['secreto', 'votacion', 'nunca_nunca', 'mixto']
    return order[(order.indexOf(mode) + 1) % order.length]
  },
}
