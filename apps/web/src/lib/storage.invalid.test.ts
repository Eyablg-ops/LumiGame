import { describe, expect, it, beforeEach, vi } from 'vitest'
import { loadState, clearState } from './storage'

describe('storage invalid customRoutines', () => {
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

  it('ignore les routines perso invalides au chargement', () => {
    const bad = {
      version: 3,
      onboarded: true,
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
      customRoutines: [
        { id: 'r1', name: '', icon: '⭐', steps: [{ id: 's1', label: 'A', order: 1 }] }, // invalid: name empty, too few steps
        { id: 123, name: 'X', icon: '⭐', steps: [] }, // invalid types
      ],
      settings: { sound: true, narration: true, reducedMotion: false, highContrast: false, slowBreathing: false, dyslexiaFont: false, sensoryProfile: 'custom' },
    }
    localStorage.setItem('lumi-quest-save-v2', JSON.stringify(bad))
    const state = loadState()
    expect(state.customRoutines).toEqual([])
  })
})
