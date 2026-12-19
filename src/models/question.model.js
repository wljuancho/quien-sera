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
    return supabase.rpc('create_custom_question', {
      p_room_id: payload.room_id,
      p_actor_token: payload.actor_token,
      p_text: payload.text,
    })
  },
}
