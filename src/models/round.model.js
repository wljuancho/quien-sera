import { supabase } from '../core/supabase.js'

export const roundModel = {
  async list(roomId) {
    return supabase
      .from('game_rounds')
      .select('*')
      .eq('room_id', roomId)
      .order('round', { ascending: true })
  },

  async record(payload) {
    return supabase.rpc('record_game_round', {
      p_room_id: payload.room_id,
      p_actor_token: payload.actor_token,
      p_round: payload.round,
      p_mode: payload.mode,
      p_question_id: payload.question_id,
      p_question: payload.question,
      p_target_token: payload.target_token,
    })
  },
}
