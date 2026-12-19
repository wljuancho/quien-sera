import { supabase } from '../core/supabase.js'

export const roomModel = {
  async byCode(code) {
    return supabase.from('rooms').select('*').eq('code', code).maybeSingle()
  },

  async byId(id) {
    return supabase.from('rooms').select('*').eq('id', id).maybeSingle()
  },

  async create(payload) {
    return supabase.rpc('create_room', {
      p_code: payload.code,
      p_host_token: payload.host_token,
      p_mode: payload.mode,
    })
  },

  async update(id, patch, actorToken) {
    return supabase.rpc('update_room', {
      p_room_id: id,
      p_actor_token: actorToken,
      p_patch: patch,
    })
  },

  async restart(id, mode, actorToken) {
    return supabase.rpc('restart_room', {
      p_room_id: id,
      p_actor_token: actorToken,
      p_mode: mode,
    })
  },

  subscribe(roomId, token, onChange) {
    const channel = supabase.channel(`room:${roomId}`)
    const tables = [
      ['rooms', `id=eq.${roomId}`],
      ['players', `room_id=eq.${roomId}`],
      ['questions', `room_id=eq.${roomId}`],
      ['votes', `room_id=eq.${roomId}`],
      ['secret_answers', `owner_token=eq.${token}`],
      ['game_rounds', `room_id=eq.${roomId}`],
    ]

    tables.forEach(([table, filter]) => {
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table, filter },
        () => onChange(table),
      )
    })

    channel.subscribe((status) => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
        onChange('realtime_retry')
      }
    })
    return () => supabase.removeChannel(channel)
  },
}
