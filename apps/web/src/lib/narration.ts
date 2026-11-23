import type { StoryScene } from '../types'

export type NarrationStatus = 'idle' | 'speaking' | 'paused' | 'unsupported'

let keepAliveTimer: number | null = null

function getSynthesis(): SpeechSynthesis | null {
  if (!narrationSupported()) return null
  return window.speechSynthesis
}

export function narrationSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
}

function pickVoice(): SpeechSynthesisVoice | null {
  const synthesis = getSynthesis()
  if (!synthesis) return null
  const voices = synthesis.getVoices()
  return (
    voices.find((voice) => voice.lang.toLowerCase().startsWith('fr')) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith('fr-')) ??
    null
  )
}

function stopKeepAlive(): void {
  if (keepAliveTimer !== null) {
    window.clearInterval(keepAliveTimer)
    keepAliveTimer = null
  }
}

function startKeepAlive(): void {
  stopKeepAlive()
  const synthesis = getSynthesis()
  if (!synthesis) return
  keepAliveTimer = window.setInterval(() => {
    if (synthesis.speaking && !synthesis.paused) {
      synthesis.pause()
      synthesis.resume()
    }
  }, 9000)
}

export function cancelNarration(): void {
  stopKeepAlive()
  getSynthesis()?.cancel()
}

export function pauseNarration(): void {
  const synthesis = getSynthesis()
  if (synthesis?.speaking && !synthesis.paused) synthesis.pause()
}

export function resumeNarration(): void {
  const synthesis = getSynthesis()
  if (synthesis?.paused) synthesis.resume()
}

interface SpeakOptions {
  onStart?: () => void
  onEnd?: () => void
  onError?: () => void
}

export function speakText(text: string, options: SpeakOptions = {}): Promise<void> {
  cancelNarration()
  if (!text.trim() || !narrationSupported()) {
    options.onError?.()
    return Promise.resolve()
  }
  return new Promise((resolve) => {
    const synthesis = getSynthesis()
    if (!synthesis) {
      options.onError?.()
      resolve()
      return
    }
    let settled = false
    let safetyTimer: number | null = null
    const finish = (kind: 'end' | 'error') => {
      if (settled) return
      settled = true
      if (safetyTimer !== null) window.clearTimeout(safetyTimer)
      stopKeepAlive()
      if (kind === 'end') options.onEnd?.()
      else options.onError?.()
      resolve()
    }
    const wordCount = text.trim().split(/\s+/).length
    const maxDuration = Math.min(20000, Math.max(3000, wordCount * 550))
    safetyTimer = window.setTimeout(() => finish('end'), maxDuration)
    const utterance = new SpeechSynthesisUtterance(text)
    const voice = pickVoice()
    if (voice) utterance.voice = voice
    utterance.lang = voice?.lang ?? 'fr-FR'
    utterance.rate = 0.85
    utterance.pitch = 1
    utterance.volume = 0.75
    utterance.onstart = () => {
      options.onStart?.()
      startKeepAlive()
    }
    utterance.onend = () => finish('end')
    utterance.onerror = () => finish('error')
    synthesis.speak(utterance)
  })
}

export function sceneNarrationText(scene: StoryScene, paragraph?: string): string {
  return [scene.caption, paragraph].filter(Boolean).join(' ')
}

export function questionNarrationText(question: string, hint?: string): string {
  return [question, hint && hint.trim() ? `Indice : ${hint}` : ''].filter(Boolean).join(' ')
}
