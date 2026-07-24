export const WELCOME_PHRASES: Record<string, { text: string; lang: string }> = {
  fr: { text: "As-salamu alaykoum. Bienvenue sur Iqra et Qalam. Comment puis-je t'aider aujourd'hui ?", lang: 'fr-FR' },
  en: { text: 'As-salamu alaykum. Welcome to Iqra and Qalam. How may I help you today?', lang: 'en-US' },
  es: { text: 'As-salamu alaykum. Bienvenido a Iqra y Qalam. ¿Cómo puedo ayudarte hoy?', lang: 'es-ES' },
  id: { text: "Assalamu'alaikum. Selamat datang di Iqra dan Qalam. Ada yang bisa saya bantu hari ini?", lang: 'id-ID' },
  zh: { text: 'As-salamu alaykum. 欢迎来到 Iqra 和 Qalam。今天我能为您做些什么?', lang: 'zh-CN' },
}

export function getBestVoice(langPrefix: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
  const voices = window.speechSynthesis.getVoices()
  if (voices.length === 0) return null
  const p = langPrefix.toLowerCase()
  const matches = voices.filter(v => v.lang.toLowerCase().startsWith(p))
  const priorities = ['google', 'neural', 'premium', 'enhanced', 'natural', 'denise', 'julie', 'amelie', 'thomas', 'samantha', 'zira', 'microsoft']
  for (const kw of priorities) {
    const found = matches.find(v => v.name.toLowerCase().includes(kw))
    if (found) return found
  }
  return matches[0] ?? null
}

export function speakText(text: string, lang: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()

  const doSpeak = () => {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang
    u.rate = 0.95
    u.pitch = 1
    u.volume = 1
    const voice = getBestVoice(lang.split('-')[0])
    if (voice) u.voice = voice
    window.speechSynthesis.speak(u)
  }

  if (window.speechSynthesis.getVoices().length === 0) {
    const onLoaded = () => {
      window.speechSynthesis.removeEventListener('voiceschanged', onLoaded)
      doSpeak()
    }
    window.speechSynthesis.addEventListener('voiceschanged', onLoaded)
    setTimeout(() => window.speechSynthesis.removeEventListener('voiceschanged', onLoaded), 3000)
    setTimeout(doSpeak, 200)
  } else {
    doSpeak()
  }
}

export function stopSpeaking() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
}

export function isMuted(): boolean {
  if (typeof window === 'undefined') return false
  return localStorage.getItem('iqra-chat-muted') === '1'
}

export function setMuted(muted: boolean) {
  if (typeof window === 'undefined') return
  localStorage.setItem('iqra-chat-muted', muted ? '1' : '0')
}

export function isRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false
  const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }
  return !!(w.SpeechRecognition || w.webkitSpeechRecognition)
}

interface RecResult {
  isFinal: boolean
  length: number
  [index: number]: { transcript: string; confidence: number }
}

interface RecResultList {
  length: number
  [index: number]: RecResult
}

export interface RecEvent {
  results: RecResultList
  resultIndex: number
}

interface RecognitionInstance {
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((e: RecEvent) => void) | null
  onend: (() => void) | null
  onerror: ((e: { error: string }) => void) | null
  continuous: boolean
  interimResults: boolean
  lang: string
}

export function createRecognition(lang: string): RecognitionInstance | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: new () => RecognitionInstance; webkitSpeechRecognition?: new () => RecognitionInstance }
  const SR = w.SpeechRecognition || w.webkitSpeechRecognition
  if (!SR) return null
  const rec = new SR()
  rec.lang = lang
  rec.continuous = false
  rec.interimResults = true
  return rec
}