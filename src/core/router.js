export function navigate(path) {
  window.location.hash = path
}

export function startRouter(routes) {
  const resolve = () => {
    const hash = window.location.hash || '#/'
    const path = hash.replace(/^#/, '')
    const roomMatch = path.match(/^\/sala\/([A-Za-z0-9]{6})$/)
    const route = path === '/'
      ? 'landing'
      : path === '/salas'
        ? 'enter'
        : path === '/dashadminjuan'
          ? 'admin'
          : roomMatch
            ? 'room'
            : 'landing'
    routes[route]?.(roomMatch ? roomMatch[1].toUpperCase() : undefined)
  }

  window.addEventListener('hashchange', resolve)
  resolve()
  return resolve
}
