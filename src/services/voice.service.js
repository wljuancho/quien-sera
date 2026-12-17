import { SWITCH_PHRASE } from '../core/config.js'
import { gameService } from './game.service.js'

function normalizeSpoken(text) {
  return gameService.normalize(text).replace(/\b(Y|E)\b/g, ' ').replace(/\s+/g, ' ').trim()
}

export const voiceService = {
  recognition: null,
  listening: false,

  supported() {
    return typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
  },

  start(onPhrase, onEnd) {
    if (!this.supported() || this.listening) return false
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new Recognition()
    recognition.lang = 'es-ES'
    recognition.continuous = true
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const said = normalizeSpoken(event.results[i][0].transcript)
        if (said.includes(normalizeSpoken(SWITCH_PHRASE))) onPhrase(said)
      }
    }
    recognition.onend = () => {
      this.listening = false
      onEnd?.()
    }
    recognition.onerror = () => {
      this.listening = false
      onEnd?.()
    }

    this.recognition = recognition
    this.listening = true
    recognition.start()
    return true
  },

  stop() {
    if (this.recognition && this.listening) {
      this.recognition.stop()
      this.listening = false
    }
  },
}
