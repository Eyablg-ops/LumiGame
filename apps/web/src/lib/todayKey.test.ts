import { describe, expect, it } from 'vitest'
import { createInitialState, todayKey } from './progression'

describe('todayKey', () => {
  it('uses local date parts', () => {
    expect(todayKey(new Date(2026, 2, 8, 0, 30))).toBe('2026-03-08')
  })
})

describe('daily mood key usage', () => {
  it('stores and reads mood with the local day key', () => {
    const state = createInitialState()
    const key = todayKey(new Date(2026, 2, 8, 0, 30))
    state.moodCheckins = { [key]: 'joie' }
    expect(state.moodCheckins[key]).toBe('joie')
  })
})
