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
    return supabase.from('votes').insert(payload).select().single()
  },
}
