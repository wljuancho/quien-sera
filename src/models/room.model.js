import { supabase } from '../core/supabase.js'

export const roomModel = {
  async byCode(code) {
    return supabase.from('rooms').select('*').eq('code', code).maybeSingle()
  },

  async byId(id) {
    return supabase.from('rooms').select('*').eq('id', id).maybeSingle()
  },

  async create(payload) {
    return supabase.from('rooms').insert(payload).select().single()
  },

  async update(id, patch) {
    return supabase.from('rooms').update(patch).eq('id', id).select().single()
  },

  subscribe(roomId, token, onChange) {
    const channel = supabase.channel(`room:${roomId}`)
    const tables = [
      ['rooms', `id=eq.${roomId}`],
      ['players', `room_id=eq.${roomId}`],
      ['questions', `room_id=eq.${roomId}`],
      ['votes', `room_id=eq.${roomId}`],
      ['secret_answers', `owner_token=eq.${token}`],
    ]

    tables.forEach(([table, filter]) => {
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table, filter },
        () => onChange(table),
      )
    })

    channel.subscribe()
    return () => supabase.removeChannel(channel)
  },
}
