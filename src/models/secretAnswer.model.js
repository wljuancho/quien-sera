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
    return supabase.from('secret_answers').insert(payload).select().single()
  },
}
