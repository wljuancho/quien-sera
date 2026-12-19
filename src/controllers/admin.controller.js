import { supabase } from '../core/supabase.js'
import { mount, on } from '../core/dom.js'
import { store } from '../core/app-state.js'
import { adminLoginView, adminDashboardView } from '../views/admin.view.js'

export const adminController = {
  listeners: [],
  username: '',
  password: '',
  loading: false,
  error: '',
  lockedUntil: '',
  authenticated: false,
  data: { rooms: [], players: [], votes: [], answers: [], questions: [] },

  renderLogin() {
    mount(adminLoginView({
      username: this.username,
      error: this.error,
      loading: this.loading,
      lockedUntil: this.lockedUntil,
    }))
  },

  renderDashboard() {
    mount(adminDashboardView({ ...this.data, loading: this.loading, error: this.error }))
  },

  async checkApproval() {
    const { data: sessionData } = await supabase.auth.getSession()
    if (!sessionData.session) return false
    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError || !userData.user) return false
    const { data, error } = await supabase.rpc('is_admin_approved')
    return !error && data === true
  },

  async loadData() {
    this.loading = true
    this.error = ''
    this.renderDashboard()

    const [rooms, players, votes, answers, questions] = await Promise.all([
      supabase.from('rooms').select('*').order('created_at', { ascending: false }),
      supabase.from('players').select('*').order('joined_at', { ascending: true }),
      supabase.from('votes').select('*').order('created_at', { ascending: false }),
      supabase.from('secret_answers').select('*').order('created_at', { ascending: false }),
      supabase.from('questions').select('*').order('created_at', { ascending: false }),
    ])

    const failed = [rooms, players, votes, answers, questions].find((result) => result.error)
    if (failed) this.error = 'No fue posible cargar toda la información administrativa.'
    this.data = {
      rooms: rooms.data || [],
      players: players.data || [],
      votes: votes.data || [],
      answers: answers.data || [],
      questions: questions.data || [],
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

    const email = `${username.toLowerCase()}@admin.local`
    const result = await supabase.auth.signInWithPassword({
      email,
      password: this.password,
    })

    if (result.error) {
      this.loading = false
      this.error = 'Usuario o contraseña incorrectos.'
      this.renderLogin()
      return
    }

    const approved = await this.checkApproval()
    if (!approved) {
      await supabase.auth.signOut()
      this.loading = false
      this.error = 'Este usuario no tiene aprobación administrativa.'
      this.renderLogin()
      return
    }

    await supabase.rpc('admin_login_success', { p_username: username })
    this.authenticated = true
    this.password = ''
    this.loading = false
    this.error = ''
    this.lockedUntil = ''
    window.history.replaceState(null, '', '#/dashadminjuan')
    await this.loadData()
  },

  async logout() {
    await supabase.auth.signOut()
    this.authenticated = false
    this.username = ''
    this.password = ''
    this.error = ''
    this.lockedUntil = ''
    window.location.hash = '/'
  },

  async activate() {
    this.username = ''
    this.password = ''
    this.error = ''
    this.loading = false
    this.lockedUntil = ''
    this.authenticated = await this.checkApproval()

    if (!this.authenticated) {
      await supabase.auth.signOut()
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
    )
  },

  deactivate() {
    this.listeners.forEach((off) => off())
    this.listeners = []
  },
}
