import { supabase } from '../core/supabase.js'

export const playerModel = {
  async list(roomId) {
    return supabase
      .from('players')
      .select('*')
      .eq('room_id', roomId)
      .order('player_number', { ascending: true })
  },

  async join(payload) {
    return supabase.from('players').insert(payload).select().single()
  },

  async byToken(token) {
    return supabase.from('players').select('*').eq('token', token).maybeSingle()
  },

  async update(id, patch) {
    return supabase.from('players').update(patch).eq('id', id).select().single()
  },
}
