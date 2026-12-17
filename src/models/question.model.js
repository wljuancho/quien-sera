import { supabase } from '../core/supabase.js'

export const questionModel = {
  async list(roomId) {
    return supabase
      .from('questions')
      .select('*')
      .or(`room_id.is.null,room_id.eq.${roomId}`)
      .order('created_at', { ascending: true })
  },

  async create(payload) {
    return supabase.from('questions').insert(payload).select().single()
  },
}
