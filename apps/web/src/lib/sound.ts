type ChimeKind = 'reward' | 'page' | 'calm'

let sharedContext: AudioContext | null = null

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  try {
    if (!sharedContext) {
      const AudioContextClass = window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioContextClass) return null
      sharedContext = new AudioContextClass()
    }
    if (sharedContext.state === 'suspended') void sharedContext.resume()
    return sharedContext
  } catch {
    return null
  }
}

export function playChime(kind: ChimeKind, enabled = true): void {
  if (!enabled) return
  const context = getContext()
  if (!context) return
  try {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const now = context.currentTime
    oscillator.type = 'sine'
    if (kind === 'reward') {
      oscillator.frequency.setValueAtTime(660, now)
      oscillator.frequency.linearRampToValueAtTime(880, now + 0.15)
      gain.gain.setValueAtTime(0.06, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(now)
      oscillator.stop(now + 0.35)
    } else if (kind === 'calm') {
      oscillator.type = 'triangle'
      oscillator.frequency.setValueAtTime(440, now)
      oscillator.frequency.linearRampToValueAtTime(392, now + 0.5)
      gain.gain.setValueAtTime(0.04, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(now)
      oscillator.stop(now + 0.6)
    } else {
      oscillator.frequency.setValueAtTime(520, now)
      oscillator.frequency.linearRampToValueAtTime(560, now + 0.12)
      gain.gain.setValueAtTime(0.035, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(now)
      oscillator.stop(now + 0.2)
    }
  } catch {
    return
  }
}
