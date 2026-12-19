import { esc } from '../../core/dom.js'

export function adminSidebarView({ section = 'overview', open = false }) {
  const items = [
    ['overview', 'Resumen'],
    ['rooms', 'Salas'],
    ['players', 'Jugadores'],
  ]
  return `
    <aside class="admin-sidebar ${open ? 'is-open' : ''}" aria-label="Menú administrativo">
      <div class="admin-sidebar-head">
        <a class="wordmark" href="#/" aria-label="¿Quién será? Inicio">
          <span class="mark" aria-hidden="true">¿</span><span>¿Quién será?</span>
        </a>
        <button class="admin-menu-close" type="button" data-action="admin-menu-close" aria-label="Cerrar menú">×</button>
      </div>
      <nav class="admin-nav">
        ${items.map(([key, label]) => `
          <button class="admin-nav-item ${section === key ? 'is-active' : ''}" type="button" data-action="admin-section" data-section="${key}" ${section === key ? 'aria-current="page"' : ''}>
            ${esc(label)}
          </button>`).join('')}
      </nav>
      <button class="btn btn-quiet admin-logout" type="button" data-action="admin-logout">Cerrar sesión</button>
    </aside>
    <button class="admin-sidebar-scrim ${open ? 'is-open' : ''}" type="button" data-action="admin-menu-close" aria-label="Cerrar menú"></button>`
}
