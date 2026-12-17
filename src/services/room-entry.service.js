import { roomModel } from '../models/room.model.js'
import { playerModel } from '../models/player.model.js'
import { gameService } from './game.service.js'
import { identityService } from './identity.service.js'

export function errorMessage(error) {
  return error?.message || 'No se pudo completar la acción. Inténtalo de nuevo.'
}

export async function joinRoom(code, nickname) {
  const cleanCode = String(code).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)
  const cleanName = String(nickname || '').trim().slice(0, 24)
  if (cleanCode.length !== 6) return { error: 'El código debe tener 6 caracteres.' }
  if (cleanName.length < 2) return { error: 'Escribe tu nombre para entrar.' }

  const { data: room, error: roomError } = await roomModel.byCode(cleanCode)
  if (roomError || !room) return { error: 'No existe una sala con ese código.' }
  if (room.status !== 'lobby') return { error: 'Esa sala ya empezó. Pide otro código.' }

  const token = identityService.tokenFor(cleanCode)
  identityService.saveNickname(cleanName)
  const { data: existing } = await playerModel.byToken(token)
  if (!existing || existing.room_id !== room.id) {
    const { data: players } = await playerModel.list(room.id)
    const { error: joinError } = await playerModel.join({
      room_id: room.id,
      token,
      nickname: cleanName,
      player_number: (players?.length || 0) + 1,
      is_host: false,
    })
    if (joinError) return { error: errorMessage(joinError) }
  }

  return { code: cleanCode }
}

export async function createRoom(nickname) {
  const cleanName = String(nickname || '').trim().slice(0, 24)
  if (cleanName.length < 2) return { error: 'Escribe tu nombre para crear la sala.' }

  const code = gameService.makeCode()
  const token = identityService.tokenFor(code)
  identityService.saveNickname(cleanName)

  const { data: room, error } = await roomModel.create({ code, host_token: token, mode: 'mixto' })
  if (error) return { error: errorMessage(error) }

  const { error: playerError } = await playerModel.join({
    room_id: room.id,
    token,
    nickname: cleanName,
    player_number: 1,
    is_host: true,
  })
  if (playerError) return { error: errorMessage(playerError) }

  return { code }
}
