import { esc } from '../../core/dom.js'

function countByDay(rooms) {
  const map = new Map()
  rooms.forEach((room) => {
    const day = room.created_at ? String(room.created_at).slice(0, 10) : 'Sin fecha'
    map.set(day, (map.get(day) || 0) + 1)
  })
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-7)
}

function topQuestions(rounds) {
  const map = new Map()
  rounds.forEach((round) => {
    const text = String(round.question || '').trim()
    if (text) map.set(text, (map.get(text) || 0) + 1)
  })
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
}

export function adminOverviewView({ rooms = [], players = [], rounds = [], loading = false, error = '' }) {
  const activeRooms = rooms.filter((room) => room.status !== 'finalizada')
  const finishedRooms = rooms.filter((room) => room.status === 'finalizada')
  const playerCount = new Set(players.map((player) => player.id)).size
  const daily = countByDay(rooms)
  const top = topQuestions(rounds)
  const maxDaily = Math.max(1, ...daily.map(([, count]) => count))
  const maxQuestion = Math.max(1, ...top.map(([, count]) => count))

  return `
    <div class="admin-content-heading">
      <div>
        <p class="admin-eyebrow">Panel administrativo</p>
        <h1>Actividad de partidas</h1>
        <p class="admin-heading-copy">Un resumen claro de las salas y la actividad registrada.</p>
      </div>
      <button class="btn btn-outline admin-refresh" data-action="admin-refresh" type="button" ${loading ? 'disabled' : ''}>
        <span aria-hidden="true">↻</span>${loading ? 'Actualizando…' : 'Actualizar datos'}
      </button>
    </div>
    ${error ? `<p class="admin-alert admin-alert-error" role="alert"><span class="admin-alert-mark" aria-hidden="true">!</span><span><strong>No se pudieron cargar los datos</strong><span>${esc(error)}</span></span></p>` : ''}
    ${loading ? '<p class="admin-alert admin-alert-loading" role="status"><span class="admin-spinner" aria-hidden="true"></span><span>Actualizando el resumen…</span></p>' : ''}
    <section aria-label="Resumen de actividad">
      <div class="admin-stats">
        <article class="admin-stat"><span class="admin-stat-label">Salas totales</span><strong>${rooms.length}</strong><span class="admin-stat-note">Registradas en el sistema</span></article>
        <article class="admin-stat admin-stat-live"><span class="admin-stat-label"><i aria-hidden="true"></i>En actividad</span><strong>${activeRooms.length}</strong><span class="admin-stat-note">Salas no finalizadas</span></article>
        <article class="admin-stat"><span class="admin-stat-label">Finalizadas</span><strong>${finishedRooms.length}</strong><span class="admin-stat-note">Partidas completadas</span></article>
        <article class="admin-stat"><span class="admin-stat-label">Participantes únicos</span><strong>${playerCount}</strong><span class="admin-stat-note">Personas registradas</span></article>
      </div>
    </section>
    <div class="admin-chart-grid">
      <section class="admin-panel admin-chart-card" aria-labelledby="admin-daily-title">
        <div class="admin-panel-heading"><div><p class="admin-eyebrow">Tendencia</p><h2 id="admin-daily-title">Salas creadas por día</h2></div><span class="admin-panel-meta">Últimos 7 días con actividad</span></div>
        ${daily.length ? `<div class="admin-chart" role="img" aria-label="Salas creadas por día: ${daily.map(([day, count]) => `${esc(day)}, ${count}`).join('; ')}">${daily.map(([day, count]) => `
          <div class="admin-chart-column" aria-hidden="true">
            <strong>${count}</strong>
            <span class="admin-chart-bar-wrap"><span class="admin-chart-bar" style="height:${Math.max(8, Math.round((count / maxDaily) * 136))}px"></span></span>
            <small>${esc(day.slice(5))}</small>
          </div>`).join('')}</div>` : '<div class="admin-empty"><strong>Aún no hay actividad</strong><span>Cuando se creen salas, verás aquí el movimiento por día.</span></div>'}
      </section>
      <section class="admin-panel admin-chart-card" aria-labelledby="admin-questions-title">
        <div class="admin-panel-heading"><div><p class="admin-eyebrow">Contenido</p><h2 id="admin-questions-title">Preguntas más usadas</h2></div><span class="admin-panel-meta">Hasta 5 preguntas</span></div>
        ${top.length ? `<div class="admin-question-bars">${top.map(([text, count]) => `
          <div class="admin-question-row">
            <div><span title="${esc(text)}">${esc(text)}</span><strong>${count}</strong></div>
            <span class="admin-question-track" aria-hidden="true"><span style="width:${Math.round((count / maxQuestion) * 100)}%"></span></span>
          </div>`).join('')}</div>` : '<div class="admin-empty"><strong>Sin preguntas registradas</strong><span>Las preguntas aparecerán aquí cuando se jueguen rondas.</span></div>'}
      </section>
    </div>`
}
