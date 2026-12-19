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
        <p class="card-title">Panel administrativo</p>
        <h1>Actividad de partidas</h1>
      </div>
      <button class="btn btn-outline" type="button" data-action="admin-refresh" ${loading ? 'disabled' : ''}>${loading ? 'Actualizando…' : 'Actualizar datos'}</button>
    </div>
    ${error ? `<p class="error" role="alert">${esc(error)}</p>` : ''}
    ${loading ? '<p class="notice" role="status">Cargando información…</p>' : ''}
    <div class="admin-stats">
      <article class="paper"><p class="small muted">Salas totales</p><strong>${rooms.length}</strong></article>
      <article class="paper"><p class="small muted">Jugando ahora</p><strong>${activeRooms.length}</strong></article>
      <article class="paper"><p class="small muted">Finalizadas</p><strong>${finishedRooms.length}</strong></article>
      <article class="paper"><p class="small muted">Participantes únicos</p><strong>${playerCount}</strong></article>
    </div>
    <div class="admin-chart-grid">
      <section class="paper admin-chart-card">
        <p class="card-title">Salas creadas por día</p>
        ${daily.length ? `<div class="admin-chart">${daily.map(([day, count]) => `
          <div class="admin-chart-column">
            <strong>${count}</strong>
            <span class="admin-chart-bar" style="height:${Math.round((count / maxDaily) * 150)}px"></span>
            <small>${esc(day.slice(5))}</small>
          </div>`).join('')}</div>` : '<p class="notice">Sin datos.</p>'}
      </section>
      <section class="paper admin-chart-card">
        <p class="card-title">Preguntas más usadas</p>
        ${top.length ? `<div class="admin-question-bars">${top.map(([text, count]) => `
          <div class="admin-question-row">
            <div><span>${esc(text)}</span><strong>${count}</strong></div>
            <span class="admin-question-track"><span style="width:${Math.round((count / maxQuestion) * 100)}%"></span></span>
          </div>`).join('')}</div>` : '<p class="notice">Sin datos.</p>'}
      </section>
    </div>`
}
