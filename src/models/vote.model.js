import { supabase } from '../core/supabase.js'

export const voteModel = {
  async list(roomId, round) {
    return supabase
      .from('votes')
      .select('*')
      .eq('room_id', roomId)
      .eq('round', round)
  },

  async submit(payload) {
    return supabase.rpc('submit_vote', {
      p_room_id: payload.room_id,
      p_round: payload.round,
      p_voter_token: payload.voter_token,
      p_target_token: payload.target_token,
    })
  },

  async submitSecret(payload) {
    return supabase.rpc('submit_secret_votes', {
      p_room_id: payload.room_id,
      p_round: payload.round,
      p_voter_token: payload.voter_token,
      p_target_tokens: payload.target_tokens,
    })
  },
}
