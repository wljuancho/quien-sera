import { store } from '../core/app-state.js'
import { mount } from '../core/dom.js'
import { landingView } from '../views/landing.view.js'

export const landingController = {
  unsubscribe: null,

  activate() {
    store.set({ view: 'landing', error: '', banner: '' })
    mount(landingView())
    this.unsubscribe = store.subscribe(() => mount(landingView()))
  },

  deactivate() {
    this.unsubscribe?.()
  },
}
