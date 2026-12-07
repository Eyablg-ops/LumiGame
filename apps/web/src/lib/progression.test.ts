import { describe, expect, it } from 'vitest'
import {
  addReward,
  advanceQuest,
  claimChest,
  createInitialState,
  evaluateBadges,
  getDailyProgress,
  isChestReady,
  levelFromXp,
  recordRoutineCompletion,
  recordUsage,
  registerActivity,
  stageIndex,
  withBadges,
} from './progression'

describe('progression', () => {
  it('calcule le niveau et le stade de Lumi', () => {
    expect(levelFromXp(0)).toBe(1)
    expect(levelFromXp(99)).toBe(1)
    expect(levelFromXp(100)).toBe(2)
    expect(levelFromXp(5000)).toBe(10)
    expect(stageIndex(1)).toBe(0)
    expect(stageIndex(5)).toBe(2)
    expect(stageIndex(10)).toBe(4)
  })

  it('cumule récompenses et graines', () => {
    const state = addReward(createInitialState(), 30, 5)
    expect(state.xp).toBe(30)
    expect(state.seeds).toBe(5)
  })

  it('incrémente la série seulement un jour différent', () => {
    const first = registerActivity(createInitialState(), '2026-11-20')
    expect(first.streak).toBe(1)
    expect(registerActivity(first, '2026-11-20')).toBe(first)
    const second = registerActivity(first, '2026-11-21')
    expect(second.streak).toBe(2)
    const gap = registerActivity(second, '2026-11-25')
    expect(gap.streak).toBe(1)
  })

  it('débloque les badges aux bons moments', () => {
    let state = createInitialState()
    state = { ...state, completedRoutines: { matin: 1 } }
    expect(evaluateBadges(state)).toContain('first-routine')
    state = { ...state, breathCycles: 6, emotionGood: 5, streak: 3, xp: 400 }
    state = withBadges(state)
    expect(state.badges).toEqual(
      expect.arrayContaining(['first-routine', 'calm-master', 'emotion-detective', 'streak-3', 'level-5']),
    )
  })

  it('incrémente completedRoutines via recordRoutineCompletion', () => {
    let state = createInitialState()
    state = recordRoutineCompletion(state, 'morning')
    expect(state.completedRoutines['morning']).toBe(1)
    expect(state.badges).toContain('first-routine')
    state = recordRoutineCompletion(state, 'morning')
    expect(state.completedRoutines['morning']).toBe(2)
  })

  it('enchaîne complétion routine + quête + récompense sur le même état', () => {
    let state = createInitialState()
    state = recordRoutineCompletion(state, 'matin')
    state = advanceQuest(state, 'routine', 1, '2026-06-10')
    state = addReward(state, 30, 5)
    expect(state.completedRoutines['matin']).toBeGreaterThanOrEqual(1)
    expect(state.badges).toContain('first-routine')
    expect(state.xp).toBeGreaterThanOrEqual(30)
    expect(getDailyProgress(state, '2026-06-10').routine).toBeGreaterThanOrEqual(1)
  })

  it('deux appels consécutifs sur le même état de base ne perdent pas la progression (reward+quest)', () => {
    const base = createInitialState()
    const after1 = addReward(advanceQuest(base, 'routine', 1, '2026-06-10'), 10, 1)
    const after2 = addReward(advanceQuest(base, 'calm', 1, '2026-06-10'), 20, 2)
    // base unchanged
    expect(getDailyProgress(base, '2026-06-10').routine).toBe(0)
    expect(getDailyProgress(base, '2026-06-10').calm).toBe(0)
    // each result keeps its own progress
    expect(getDailyProgress(after1, '2026-06-10').routine).toBeGreaterThanOrEqual(1)
    expect(getDailyProgress(after2, '2026-06-10').calm).toBeGreaterThanOrEqual(1)
  })

  it('prépare un profil non initialisé et des quêtes vides', () => {
    const state = createInitialState()
    expect(state.onboarded).toBe(false)
    expect(state.characterId).toBe('lumi')
    expect(state.settings.narration).toBe(true)
    expect(getDailyProgress(state, '2026-11-22')).toEqual({
      routine: 0,
      emotion: 0,
      calm: 0,
      claimed: false,
    })
  })

  it('fait avancer les quêtes sans dépasser la cible ni mélanger les jours', () => {
    const date = '2026-11-22'
    let state = createInitialState()
    state = advanceQuest(state, 'routine', 2, date)
    expect(getDailyProgress(state, date).routine).toBe(1)
    state = advanceQuest(state, 'emotion', 5, date)
    expect(getDailyProgress(state, date).emotion).toBe(3)
    expect(advanceQuest(state, 'emotion', 1, date)).toBe(state)
    expect(getDailyProgress(state, '2026-11-23').emotion).toBe(0)
    expect(isChestReady(state, date)).toBe(false)
  })

  it('donne la récompense de quête une seule fois quand la cible est atteinte', () => {
    const date = '2026-11-22'
    let state = createInitialState()
    state = advanceQuest(state, 'emotion', 2, date)
    expect(state.xp).toBe(0)
    state = advanceQuest(state, 'emotion', 1, date)
    expect(state.xp).toBe(25)
    expect(state.seeds).toBe(4)
    expect(advanceQuest(state, 'emotion', 1, date)).toBe(state)
  })

  it('enregistre l’usage quotidien sans écraser les jours précédents', () => {
    let state = createInitialState()
    state = recordUsage(state, { opened: 'routine', completed: 'routine', xpEarned: 20 }, '2026-11-21')
    state = recordUsage(state, { opened: 'calm', completed: 'calm', xpEarned: 15 }, '2026-11-22')
    expect(state.usage['2026-11-21'].sessions).toBe(1)
    expect(state.usage['2026-11-21'].completed.routine).toBe(1)
    expect(state.usage['2026-11-22'].completed.calm).toBe(1)
    expect(state.usage['2026-11-22'].xpEarned).toBe(15)
  })

  it('ouvre le coffre seulement quand les trois quêtes sont terminées', () => {
    const date = '2026-11-22'
    let state = createInitialState()
    state = advanceQuest(state, 'routine', 1, date)
    state = advanceQuest(state, 'emotion', 3, date)
    state = advanceQuest(state, 'calm', 3, date)
    expect(isChestReady(state, date)).toBe(true)
    const claimed = claimChest(state, date)
    expect(getDailyProgress(claimed, date).claimed).toBe(true)
    expect(isChestReady(claimed, date)).toBe(false)
    expect(claimChest(claimed, date)).toBe(claimed)
    expect(withBadges(claimed).badges).toContain('daily-hero')
  })
})
