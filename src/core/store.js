export function createStore(initial = {}) {
  let state = { ...initial }
  const listeners = new Set()

  return {
    get: () => state,
    set(patch, silent = false) {
      state = { ...state, ...patch }
      if (!silent) listeners.forEach((fn) => fn(state))
    },
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
  }
}
