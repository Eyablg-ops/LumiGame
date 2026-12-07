import { describe, expect, it } from 'vitest'
import { computeReportData } from './reportData'
import { createInitialState, todayKey } from './progression'
import type { GameState } from '../types'

function mkState(partial: Partial<GameState>): GameState {
  return { ...createInitialState(), ...partial }
}

describe('reportData', () => {
  it('retourne aucune activité sur une période vide (7 jours)', () => {
    const s = mkState({ usage: {}, moodCheckins: {} })
    const end = new Date('2026-06-10T12:00:00')
    const r = computeReportData(s, 7, end)
    expect(r.periodDays).toBe(7)
    expect(r.hasAnyActivity).toBe(false)
    expect(r.activityDays).toBe(0)
    expect(r.routinesTotal).toBe(0)
    expect(r.storiesCount).toBe(0)
    expect(r.calmSessionsCount).toBe(0)
    expect(r.moodMostFrequent).toBeNull()
  })

  it('calcule sur 28 jours avec humeurs et routines', () => {
    const end = new Date('2026-06-10T12:00:00')
    const k1 = todayKey(end)
    const d2 = new Date(end); d2.setDate(d2.getDate() - 1)
    const k2 = todayKey(d2)
    const s = mkState({
      usage: {
        [k1]: { sessions: 1, completed: { routine: 2, emotion: 1, calm: 3 }, xpEarned: 20 },
        [k2]: { sessions: 1, completed: { routine: 0, emotion: 0, calm: 0 }, xpEarned: 0 },
      },
      moodCheckins: { [k1]: 'joie', [k2]: 'joie' },
    })
    const r = computeReportData(s, 28, end)
    expect(r.periodDays).toBe(28)
    expect(r.routinesTotal).toBe(2)
    expect(r.storiesCount).toBe(1)
    expect(r.calmSessionsCount).toBe(3)
    expect(r.moodMostFrequent).toBe('Joie')
    expect(r.hasAnyActivity).toBe(true)
  })

  it('inclut les routines personnalisées dans le breakdown', () => {
    const end = new Date('2026-06-10T12:00:00')
    const k1 = todayKey(end)
    const s = mkState({
      usage: { [k1]: { sessions: 1, completed: { routine: 1, emotion: 0, calm: 0 }, xpEarned: 10 } },
      completedRoutines: { 'cr-1': 2 },
      customRoutines: [{ id: 'cr-1', name: 'Douche', icon: '⭐', steps: [{ id: 's1', label: 'Eau', order: 1 }] }],
    } as any)
    const r = computeReportData(s, 7, end)
    expect(r.routineBreakdown.some((x) => x.name === 'Douche' && x.count === 2)).toBe(true)
  })

  it('affiche Routine supprimée si id perso absent', () => {
    const s = mkState({ completedRoutines: { 'cr-deleted': 3 } } as any)
    const r = computeReportData(s, 7, new Date('2026-06-10T12:00:00'))
    expect(r.routineBreakdown.some((x) => x.name === 'Routine supprimée' && x.count === 3)).toBe(true)
  })

  it('utilise les noms du catalogue pour matin et soir', () => {
    const s = mkState({ completedRoutines: { matin: 1, soir: 2 } } as any)
    const r = computeReportData(s, 7, new Date('2026-06-10T12:00:00'))
    const matin = r.routineBreakdown.find((x) => x.id === 'matin')
    const soir = r.routineBreakdown.find((x) => x.id === 'soir')
    expect(matin?.name).toBeTruthy()
    expect(soir?.name).toBeTruthy()
    expect(matin?.name).not.toBe('Routine supprimée')
    expect(soir?.name).not.toBe('Routine supprimée')
  })

  it('prénom masqué par défaut est géré côté affichage (test data ok)', () => {
    const s = mkState({ childName: 'Lina' })
    const r = computeReportData(s, 7, new Date('2026-06-10T12:00:00'))
    expect(r.periodDays).toBe(7)
  })
})
