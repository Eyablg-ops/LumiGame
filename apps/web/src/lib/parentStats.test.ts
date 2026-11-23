import { describe, expect, it } from 'vitest'
import { buildParentStats, usageLevel } from './parentStats'
import { createInitialState, recordUsage } from './progression'

describe('statistiques Parent', () => {
  it('résume les jours, la fréquence et les activités de la semaine', () => {
    const date = new Date(2026, 10, 23)
    let state = createInitialState()
    state = recordUsage(state, { opened: 'routine', completed: 'routine', xpEarned: 20 }, '2026-11-22')
    state = recordUsage(state, { opened: 'emotion', completed: 'emotion', xpEarned: 25 }, '2026-11-23')
    state = { ...state, streak: 2, xp: 45 }

    const stats = buildParentStats(state, date)
    expect(stats.activeDays).toBe(2)
    expect(stats.sessionsWeek).toBe(2)
    expect(stats.activitiesWeek).toBe(2)
    expect(stats.xpWeek).toBe(45)
    expect(stats.totals).toEqual({ routine: 1, emotion: 1, calm: 0 })
    expect(stats.week).toHaveLength(7)
    expect(stats.month).toHaveLength(28)
    expect(stats.week[6].isToday).toBe(true)
  })

  it('distingue les jours sans usage des jours chargés', () => {
    const date = new Date(2026, 10, 23)
    const state = recordUsage(createInitialState(), { opened: 'calm', completed: 'calm', xpEarned: 15 }, '2026-11-23')
    const stats = buildParentStats(state, date)
    expect(usageLevel(stats.week[0])).toBe(0)
    expect(usageLevel(stats.week[6])).toBe(1)
  })
})
