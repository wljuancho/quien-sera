import { esc } from '../../core/dom.js'
import { gameService } from '../../services/game.service.js'

export function resultsView({ room, players, votes, me }) {
  const rows = gameService.tally(votes, players)
  const total = votes.length

  return `
    <div class="paper rise">
      <p class="small muted">Resultados · ronda ${room.round}</p>
      <h2 style="margin-top:18px">Así votó la sala</h2>
      <p class="muted small" style="margin-top:10px">${esc(room.question)}</p>
      <div class="results" style="margin-top:28px">
        ${rows.map((row) => `
          <div class="result-row">
            <span class="result-name">${row.player.player_number} · ${esc(row.player.nickname)}</span>
            <span class="result-pct">${row.pct}%</span>
            <div class="result-bar"><span style="width:${row.pct}%"></span></div>
          </div>`).join('')}
      </div>
      <p class="small muted" style="margin-top:18px">${total} ${total === 1 ? 'voto contado' : 'votos contados'}</p>
    </div>
    ${me?.is_host ? '<button class="btn mt-4" data-action="next">Siguiente ronda</button>' : '<p class="notice" style="margin-top:20px">Esperando a que el anfitrión continue…</p>'}`
}
