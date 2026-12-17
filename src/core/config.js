export const SUPABASE_URL = import.meta.env?.VITE_SUPABASE_URL
export const SUPABASE_ANON_KEY = import.meta.env?.VITE_SUPABASE_ANON_KEY

export const MODES = ['secreto', 'votacion', 'nunca_nunca', 'mixto']

export const MODE_LABEL = {
  secreto: 'Pregunta secreta',
  votacion: 'Votación',
  nunca_nunca: 'Yo nunca nunca',
  mixto: 'Combinado',
}

export const MODE_HINT = {
  secreto: 'Solo una persona ve la pregunta. Nadie más sabe qué le preguntaron ni qué respondió.',
  votacion: 'Todos ven la pregunta y eligen a alguien. Al terminar se ven los porcentajes.',
  nunca_nunca: 'Una persona muestra una frase y el grupo responde presencialmente.',
  mixto: 'El juego elige entre los tres modos en cada ronda.',
}

export const VOTE_SECONDS = 30
export const SWITCH_PHRASE = 'cambio de modo de juego'
export const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
