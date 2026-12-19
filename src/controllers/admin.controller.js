import { supabase } from '../core/supabase.js'
import { mount, on } from '../core/dom.js'
import { adminLoginView, adminDashboardView } from '../views/admin.view.js'

export const adminController = {
  listeners: [],
  username: '',
  password: '',
  loading: false,
  error: '',
  lockedUntil: '',
  authenticated: false,
  data: { rooms: [], players: [], votes: [], answers: [], questions: [], rounds: [] },
  sessionToken: '',
  section: 'overview',
  sidebarOpen: false,
  selectedRoomId: '',
  selectedPlayerToken: '',
  roundModal: '',
  confirmDialog: null,

  renderLogin() {
    mount(adminLoginView({
      username: this.username,
      error: this.error,
      loading: this.loading,
      lockedUntil: this.lockedUntil,
    }))
  },

  renderDashboard() {
    mount(adminDashboardView({
      ...this.data,
      loading: this.loading,
      error: this.error,
      section: this.section,
      sidebarOpen: this.sidebarOpen,
      selectedRoomId: this.selectedRoomId,
      selectedPlayerToken: this.selectedPlayerToken,
      roundModal: this.roundModal,
      confirmDialog: this.confirmDialog,
    }))
    if (this.confirmDialog?.open) {
      requestAnimationFrame(() => {
        document.querySelector('[data-action="admin-confirm-action"]')?.focus()
      })
    }
  },

  async checkApproval() {
    this.sessionToken = sessionStorage.getItem('admin_session') || ''
    if (!this.sessionToken) return false
    const { data, error } = await supabase.rpc('admin_session_valid', {
      p_token: this.sessionToken,
    })
    return !error && data === true
  },

  async loadData() {
    this.loading = true
    this.error = ''
    this.renderDashboard()

    const result = await supabase.rpc('admin_dashboard_data', {
      p_token: this.sessionToken,
    })
    if (result.error || !result.data) {
      this.error = 'No fue posible cargar toda la información administrativa.'
      this.loading = false
      this.renderDashboard()
      return
    }
    this.data = {
      rooms: result.data.rooms || [],
      players: result.data.players || [],
      votes: result.data.votes || [],
      answers: result.data.answers || [],
      questions: result.data.questions || [],
      rounds: result.data.rounds || [],
    }
    this.loading = false
    this.renderDashboard()
  },

  formatLockTime(iso) {
    if (!iso) return ''
    const date = new Date(iso)
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  },

  async login(event) {
    event?.preventDefault?.()
    if (this.loading) return

    const username = this.username.trim()
    if (!username || !this.password) {
      this.error = 'Ingresa el usuario y la contraseña.'
      this.renderLogin()
      return
    }

    this.loading = true
    this.error = ''
    this.renderLogin()

    const gate = await supabase.rpc('admin_login_gate', { p_username: username })
    if (gate.error || gate.data?.allowed !== true) {
      this.loading = false
      this.lockedUntil = this.formatLockTime(gate.data?.locked_until)
      this.error = this.lockedUntil ? '' : 'Usuario o contraseña incorrectos.'
      this.renderLogin()
      return
    }

    const result = await supabase.rpc('admin_verify_login', {
      p_username: username,
      p_password: this.password,
    })

    if (result.error || result.data?.ok !== true) {
      this.loading = false
      this.error = result.data?.message || 'Usuario o contraseña incorrectos.'
      this.renderLogin()
      return
    }

    this.sessionToken = result.data.token
    sessionStorage.setItem('admin_session', this.sessionToken)
    this.authenticated = true
    this.password = ''
    this.loading = false
    this.error = ''
    this.lockedUntil = ''
    window.history.replaceState(null, '', '#/dashadminjuan')
    await this.loadData()
  },

  async logout() {
    if (this.sessionToken) {
      await supabase.rpc('admin_logout', { p_token: this.sessionToken })
    }
    sessionStorage.removeItem('admin_session')
    this.sessionToken = ''
    this.authenticated = false
    this.username = ''
    this.password = ''
    this.error = ''
    this.lockedUntil = ''
    window.location.hash = '/'
  },

  async setSection(section) {
    if (!['overview', 'rooms', 'players'].includes(section)) return
    this.section = section
    this.sidebarOpen = false
    this.selectedRoomId = ''
    this.selectedPlayerToken = ''
    this.roundModal = ''
    this.renderDashboard()
  },

  async finalizeRoom(roomId) {
    this.confirmDialog = {
      open: true,
      title: 'Finalizar sala',
      message: 'La partida pasará a estado finalizado. Podrás consultar su información, pero dejará de estar activa.',
      confirmLabel: 'Finalizar sala',
      tone: 'default',
      action: 'finalize',
      roomId,
    }
    this.renderDashboard()
  },

  async performFinalizeRoom(roomId) {
    const result = await supabase.rpc('admin_finalize_room', {
      p_token: this.sessionToken,
      p_room_id: roomId,
    })
    if (result.error) this.error = 'No fue posible finalizar la sala.'
    await this.loadData()
  },

  async deleteRoom(roomId) {
    this.confirmDialog = {
      open: true,
      title: 'Eliminar sala',
      message: 'Se eliminarán permanentemente la sala, sus jugadores, rondas, votos y respuestas relacionadas. Las preguntas se conservarán. Esta acción no se puede deshacer.',
      confirmLabel: 'Eliminar sala',
      tone: 'danger',
      action: 'delete',
      roomId,
    }
    this.renderDashboard()
  },

  async performDeleteRoom(roomId) {
    const result = await supabase.rpc('admin_delete_room', {
      p_token: this.sessionToken,
      p_room_id: roomId,
    })
    if (result.error) this.error = 'No fue posible eliminar la sala.'
    this.selectedRoomId = ''
    await this.loadData()
  },

  async confirmAction() {
    const dialog = this.confirmDialog
    if (!dialog) return
    this.confirmDialog = null
    if (dialog.action === 'delete') await this.performDeleteRoom(dialog.roomId)
    if (dialog.action === 'finalize') await this.performFinalizeRoom(dialog.roomId)
  },

  cancelConfirm() {
    this.confirmDialog = null
    this.renderDashboard()
  },

  async activate() {
    this.username = ''
    this.password = ''
    this.error = ''
    this.loading = false
    this.lockedUntil = ''
    this.authenticated = await this.checkApproval()

    if (!this.authenticated) {
      sessionStorage.removeItem('admin_session')
      this.renderLogin()
    } else {
      await this.loadData()
    }

    const app = document.getElementById('app')
    this.listeners.push(
      on(app, 'input', '[data-input]', (el) => {
        if (el.dataset.input === 'admin-username') this.username = el.value
        if (el.dataset.input === 'admin-password') this.password = el.value
      }),
      on(app, 'submit', '[data-form="admin-login"]', (el, event) => {
        event.preventDefault()
        this.login(event)
      }),
      on(app, 'click', '[data-action="admin-logout"]', () => this.logout()),
      on(app, 'click', '[data-action="admin-refresh"]', () => this.loadData()),
      on(app, 'click', '[data-action="admin-confirm-cancel"]', () => this.cancelConfirm()),
      on(app, 'click', '[data-action="admin-confirm-action"]', () => this.confirmAction()),
      on(app, 'click', '[data-action="admin-menu-open"]', () => {
        this.sidebarOpen = true
        this.renderDashboard()
      }),
      on(app, 'click', '[data-action="admin-menu-close"]', () => {
        this.sidebarOpen = false
        this.renderDashboard()
      }),
      on(app, 'click', '[data-action="admin-section"]', (el) => this.setSection(el.dataset.section)),
      on(app, 'click', '[data-action="admin-open-room"]', (el) => {
        this.selectedRoomId = el.dataset.roomId
        this.roundModal = ''
        this.renderDashboard()
      }),
      on(app, 'click', '[data-action="admin-close-modal"]', () => {
        this.roundModal = ''
        this.selectedRoomId = ''
        this.renderDashboard()
      }),
      on(app, 'click', '[data-action="admin-open-round-modal"]', (el) => {
        this.selectedRoomId = el.dataset.roomId
        this.roundModal = el.dataset.modal
        this.renderDashboard()
      }),
      on(app, 'click', '[data-action="admin-finish-room"]', (el) => this.finalizeRoom(el.dataset.roomId)),
      on(app, 'click', '[data-action="admin-delete-room"]', (el) => this.deleteRoom(el.dataset.roomId)),
      on(app, 'click', '[data-action="admin-open-player-room"]', (el) => {
        this.selectedRoomId = el.dataset.roomId
        this.selectedPlayerToken = ''
        this.renderDashboard()
      }),
      on(app, 'click', '[data-action="admin-open-player"]', (el) => {
        this.selectedRoomId = el.dataset.roomId
        this.selectedPlayerToken = el.dataset.playerToken
        this.renderDashboard()
      }),
      on(app, 'click', '[data-action="admin-close-player-modal"]', () => {
        this.selectedPlayerToken = ''
        this.renderDashboard()
      }),
      on(app, 'keydown', '.confirm-dialog', (el, event) => {
        if (event.key === 'Escape') this.cancelConfirm()
      }),
    )
  },

  deactivate() {
    this.listeners.forEach((off) => off())
    this.listeners = []
  },
}
