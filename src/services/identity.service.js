const tokenKey = (code) => `quien-sera:token:${code}`
const nickKey = 'quien-sera:nickname'

export const identityService = {
  tokenFor(code) {
    let token = localStorage.getItem(tokenKey(code))
    if (!token) {
      token = crypto.randomUUID()
      localStorage.setItem(tokenKey(code), token)
    }
    return token
  },

  nickname() {
    return localStorage.getItem(nickKey) || ''
  },

  saveNickname(value) {
    localStorage.setItem(nickKey, value.trim().slice(0, 24))
  },

  forget(code) {
    localStorage.removeItem(tokenKey(code))
  },
}
