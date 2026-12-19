# ¿Quién será?

Juego de fiesta en tiempo real con cuatro modos: pregunta secreta, votación, yo nunca nunca y combinado. Creado con Vite, Tailwind CSS, JavaScript modular (MVC) y Supabase.

## Arquitectura

- `src/core/` — configuración, cliente de Supabase, store, DOM y router.
- `src/models/` — acceso a tablas (rooms, players, questions, secret_answers, votes).
- `src/services/` — lógica de dominio (rondas, votos, identidad, voz, entrada a salas).
- `src/controllers/` — orquestación de eventos y suscripciones en tiempo real.
- `src/views/` — plantillas puras, sin efectos secundarios: `landing.view.js`, `enter.view.js`, `room.view.js` y los componentes de la sala.
- `src/styles/` — tokens, base y componentes.

Rutas: `#/` es la landing con el botón «Comenzar juego» arriba a la derecha, `#/salas` es la página para unirse o crear una sala, y `#/sala/CODIGO` es la partida.

Para añadir un modo nuevo: crea la lógica en `services/`, su vista en `views/components/` y conecta el controlador. No hace falta tocar los demás módulos.

## Desarrollo

```bash
npm install
npm run dev
```

Las variables están en `.env` (usa `.env.example` como plantilla). La clave publishable es pública por diseño; la seguridad se apoya en el código de sala y en que cada jugador guarda su token local.

## Modos

- **Secreto:** solo el jugador elegido ve la pregunta. Escribe el nombre en voz alta y pulsa «Guardar y siguiente». Los demás solo ven a quién se la están preguntando.
- **Votación:** todos ven la pregunta y eligen a alguien. Tras 20 segundos o cuando todos votan, se muestran los porcentajes.
- **Combinado:** cada ronda elige un modo al azar. El anfitrión puede cambiarlo diciendo o escribiendo «cambio de modo de juego».
- **Yo nunca nunca:** muestra una pregunta aleatoria del banco o permite que los participantes agreguen preguntas de la sala.

## Base de datos

Proyecto Supabase: `mkjqtmcjrnaxmaeoacoh`. Las migraciones aplicadas son `initial_game_schema`, `seed_questions` y `stranger_safe_question_bank`. Las tablas de juego usan RLS con lectura pública y mutaciones validadas mediante RPC; el panel administrador requiere aprobación y sesión autenticada.

## Despliegue en Vercel

1. Sube el repositorio a GitHub.
2. En Vercel, importa el proyecto; detecta Vite automáticamente.
3. Añade las variables de entorno `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
4. Build: `npm run build`. Output: `dist`.
5. `vercel.json` ya incluye el rewrite a `index.html`.

El plan gratuito de Vercel y Supabase cubre este proyecto.
