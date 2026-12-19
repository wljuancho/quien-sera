import { supabase } from '../core/supabase.js'

export const secretAnswerModel = {
  async mine(roomId, round, token) {
    return supabase
      .from('secret_answers')
      .select('*')
      .eq('room_id', roomId)
      .eq('round', round)
      .eq('owner_token', token)
      .maybeSingle()
  },

  async submit(payload) {
    return supabase.rpc('submit_secret_answer', {
      p_room_id: payload.room_id,
      p_round: payload.round,
      p_owner_token: payload.owner_token,
      p_answer: payload.answer,
    })
  },
}
