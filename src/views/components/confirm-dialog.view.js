import { esc } from '../../core/dom.js'

export function confirmDialogView({ open = false, title = '', message = '', confirmLabel = 'Confirmar', tone = 'danger' } = {}) {
  if (!open) return ''

  return `
    <div class="confirm-dialog-backdrop" role="presentation">
      <section class="confirm-dialog paper" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-message">
        <button class="confirm-dialog-close" type="button" data-action="admin-confirm-cancel" aria-label="Cerrar">×</button>
        <div class="confirm-dialog-icon ${tone === 'danger' ? 'is-danger' : ''}" aria-hidden="true">${tone === 'danger' ? '!' : '?'}</div>
        <h2 id="confirm-dialog-title">${esc(title)}</h2>
        <p id="confirm-dialog-message" class="muted">${esc(message)}</p>
        <div class="confirm-dialog-actions">
          <button class="btn btn-quiet" type="button" data-action="admin-confirm-cancel">Cancelar</button>
          <button class="btn ${tone === 'danger' ? 'btn-danger' : ''}" type="button" data-action="admin-confirm-action">${esc(confirmLabel)}</button>
        </div>
      </section>
    </div>`
}
