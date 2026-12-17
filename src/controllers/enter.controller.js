import { store } from '../core/app-state.js'
import { mount, on } from '../core/dom.js'
import { navigate } from '../core/router.js'
import { enterView } from '../views/enter.view.js'
import { joinRoom, createRoom } from '../services/room-entry.service.js'

const render = () => mount(enterView(store.get()))

export const enterController = {
  listeners: [],
  unsubscribe: null,

  activate() {
    store.set({ view: 'enter', error: '', banner: '' })
    render()
    this.unsubscribe = store.subscribe(render)
    const app = document.getElementById('app')

    this.listeners.push(
      on(app, 'input', '[data-input]', (el) => {
        const key = el.dataset.input
        if (key === 'join-code') store.set({ joinCode: el.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) }, true)
        if (key === 'nickname') store.set({ nickname: el.value }, true)
      }),
      on(app, 'submit', '[data-form="join"]', async (el, event) => {
        event.preventDefault()
        const result = await joinRoom(store.get().joinCode, store.get().nickname)
        if (result.error) store.set({ error: result.error })
        else navigate(`/sala/${result.code}`)
      }),
      on(app, 'submit', '[data-form="create"]', async (el, event) => {
        event.preventDefault()
        const result = await createRoom(store.get().nickname)
        if (result.error) store.set({ error: result.error })
        else navigate(`/sala/${result.code}`)
      }),
    )
  },

  deactivate() {
    this.unsubscribe?.()
    this.listeners.forEach((off) => off())
    this.listeners = []
  },
}
