import { describe, expect, it, beforeEach, vi } from 'vitest'
import { loadState, clearState } from './storage'

describe('storage', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
      setItem: (key: string, value: string) => {
        store.set(key, value)
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
      clear: () => {
        store.clear()
      },
    })
    clearState()
  })

  it('charge un ancien save sans nouveaux champs avec valeurs par défaut', () => {
    const old = {
      version: 2,
      onboarded: true,
      characterId: 'lumi',
      childName: 'Lina',
      xp: 10,
      seeds: 2,
      streak: 1,
      lastPlayedDate: '2026-12-01',
      badges: [],
      completedRoutines: {},
      emotionGood: 0,
      emotionAttempts: 0,
      breathCycles: 0,
      decorations: [],
      dailyProgress: {},
      usage: {},
      moodCheckins: {},
      settings: { sound: true, narration: false, reducedMotion: false, highContrast: false, slowBreathing: false },
    }
    localStorage.setItem('lumi-quest-save-v2', JSON.stringify(old))
    const state = loadState()
    expect(state.settings.dyslexiaFont).toBe(false)
    expect(state.settings.sensoryProfile).toBe('custom')
    expect(state.settings.narration).toBe(false)
    expect(state.settings.showRefugeButton).toBe(true)
  })

  it('definit showRefugeButton a true sur un ancien save (cle inchangée)', () => {
    const old = {
      version: 2,
      onboarded: false,
      characterId: 'lumi',
      childName: 'Lina',
      xp: 0,
      seeds: 0,
      streak: 0,
      lastPlayedDate: null,
      badges: [],
      completedRoutines: {},
      emotionGood: 0,
      emotionAttempts: 0,
      breathCycles: 0,
      decorations: [],
      dailyProgress: {},
      usage: {},
      moodCheckins: {},
      settings: { sound: true, narration: true, reducedMotion: false, highContrast: false, slowBreathing: false },
    }
    localStorage.setItem('lumi-quest-save-v2', JSON.stringify(old))
    const state = loadState()
    expect(state.settings.showRefugeButton).toBe(true)
  })
})
