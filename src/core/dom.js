const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

export function cleanUtf8(value = '') {
  let text = String(value)
  if (!/Ã|Â|â€/.test(text)) return text
  try {
    const bytes = Uint8Array.from([...text].map((char) => char.charCodeAt(0)))
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    return decoded
  } catch {
    return text
  }
}

export const esc = (value = '') => cleanUtf8(value).replace(/[&<>"']/g, (c) => ESCAPES[c])

export function mount(html) {
  document.getElementById('app').innerHTML = html
}

export function on(root, type, selector, handler) {
  const listener = (event) => {
    const target = event.target.closest(selector)
    if (target && root.contains(target)) handler(target, event)
  }
  root.addEventListener(type, listener)
  return () => root.removeEventListener(type, listener)
}

export function copyText(text) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text)
  const area = document.createElement('textarea')
  area.value = text
  document.body.appendChild(area)
  area.select()
  document.execCommand('copy')
  area.remove()
  return Promise.resolve()
}

export function focusFirst(sel) {
  const el = document.querySelector(sel)
  if (el) el.focus()
}
