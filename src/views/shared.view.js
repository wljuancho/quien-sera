import { esc } from '../core/dom.js'

export const mark = () => '<span class="mark" aria-hidden="true">¿</span>'

export function header({ code = '', isHost = false, showCta = false } = {}) {
  return `
    <header class="topbar shell">
      <a class="wordmark" href="#/" aria-label="¿Quién será? Inicio">
        ${mark()}<span>¿Quién será?</span>
      </a>
      <div class="flex items-center gap-3">
        ${code ? `<span class="pill tabular">Sala ${esc(code)}</span>` : ''}
        ${isHost ? '<span class="pill">Anfitrión</span>' : ''}
        ${showCta ? '<a class="btn" href="#/salas">Comenzar juego</a>' : ''}
      </div>
    </header>`
}

export function footer() {
  return `
    <footer class="footer">
      <div class="shell">
        <p class="footer-name">¿Quién será?</p>
        <p class="small muted" style="color:#aab8bd;margin-top:18px">Preguntas secretas, votaciones y amigos. Hecho para jugar en cualquier lugar.</p>
      </div>
    </footer>`
}
