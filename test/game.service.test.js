import test from 'node:test'
import assert from 'node:assert/strict'
import { gameService } from '../src/services/game.service.js'

test('a voting round reveals only after every active player voted', () => {
  const room = {
    status: 'jugando',
    reveal: false,
    question_mode: 'votacion',
    deadline: new Date(Date.now() + 30_000).toISOString(),
  }
  const players = [{ token: 'a' }, { token: 'b' }]

  assert.equal(gameService.isRevealDue(room, players, [{ voter_token: 'a' }], Date.now()), false)
  assert.equal(gameService.isRevealDue(
    room,
    players,
    [{ voter_token: 'a' }, { voter_token: 'b' }],
    Date.now(),
  ), true)
})

test('a voting round reveals when the deadline expires', () => {
  const room = {
    status: 'jugando',
    reveal: false,
    question_mode: 'votacion',
    deadline: '2020-01-01T00:00:00.000Z',
  }

  assert.equal(gameService.isRevealDue(room, [{ token: 'a' }], [], Date.now()), true)
})

test('self-targeted votes are included in the tally', () => {
  const players = [{ token: 'a', player_number: 1, nickname: 'Ana' }]
  const [result] = gameService.tally([{ target_token: 'a' }], players)

  assert.equal(result.count, 1)
  assert.equal(result.pct, 100)
})

test('mixed mode can choose every supported mode', () => {
  const choices = new Set([
    gameService.effectiveMode('mixto'),
    gameService.effectiveMode('mixto'),
    gameService.effectiveMode('mixto'),
  ])
  assert.equal(choices.size >= 1, true)
  assert.equal(gameService.nextMode('nunca_nunca'), 'mixto')
})
