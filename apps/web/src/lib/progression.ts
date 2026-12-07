import { badges, dailyQuests } from '../data/catalog'
import type { ActivityKind, DailyQuestProgress, DayUsage, GameState, QuestId, UsageEvent } from '../types'

export const XP_PER_LEVEL = 100
export const MAX_LEVEL = 10

export function levelFromXp(xp: number): number {
  return Math.min(MAX_LEVEL, Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1)
}

export function progressInLevel(xp: number): number {
  return Math.max(0, xp) % XP_PER_LEVEL
}

export function stageIndex(level: number): number {
  return Math.min(4, Math.floor(Math.max(0, level - 1) / 2))
}

export function todayKey(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function previousDayKey(key: string): string {
  const date = new Date(`${key}T12:00:00`)
  date.setDate(date.getDate() - 1)
  return todayKey(date)
}

export function emptyDailyProgress(): DailyQuestProgress {
  return { routine: 0, emotion: 0, calm: 0, claimed: false }
}

export function emptyDayUsage(): DayUsage {
  return { sessions: 0, completed: { routine: 0, emotion: 0, calm: 0 }, xpEarned: 0 }
}

export function createInitialState(): GameState {
  return {
    version: 3,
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
    customRoutines: [],
    settings: {
      sound: true,
      narration: true,
      reducedMotion: false,
      highContrast: false,
      slowBreathing: false,
      dyslexiaFont: false,
      sensoryProfile: 'custom',
      showRefugeButton: true,
      useParentVoice: true,
    },
  }
}

export function registerActivity(state: GameState, dateKey = todayKey()): GameState {
  if (state.lastPlayedDate === dateKey) return state
  const streak =
    state.lastPlayedDate === previousDayKey(dateKey) ? state.streak + 1 : 1
  return { ...state, streak, lastPlayedDate: dateKey }
}

export function addReward(state: GameState, xp: number, seeds: number): GameState {
  return { ...state, xp: state.xp + xp, seeds: state.seeds + seeds }
}

export function recordUsage(state: GameState, event: UsageEvent, dateKey = todayKey()): GameState {
  const current = state.usage[dateKey] ?? emptyDayUsage()
  const updated: DayUsage = {
    sessions: current.sessions + (event.opened ? 1 : 0),
    completed: { ...current.completed },
    xpEarned: current.xpEarned + Math.max(0, event.xpEarned ?? 0),
  }
  if (event.completed) updated.completed[event.completed as ActivityKind] += 1
  return { ...state, usage: { ...state.usage, [dateKey]: updated } }
}

export function getDailyProgress(state: GameState, dateKey = todayKey()): DailyQuestProgress {
  return state.dailyProgress[dateKey] ?? emptyDailyProgress()
}

export function advanceQuest(
  state: GameState,
  questId: QuestId,
  amount = 1,
  dateKey = todayKey(),
): GameState {
  const quest = dailyQuests.find((item) => item.id === questId)
  if (!quest) return state
  const current = getDailyProgress(state, dateKey)
  if (current.claimed || current[questId] >= quest.target) return state
  const updated: DailyQuestProgress = {
    ...current,
    [questId]: Math.min(quest.target, current[questId] + amount),
  }
  const advanced = {
    ...state,
    dailyProgress: { ...state.dailyProgress, [dateKey]: updated },
  }
  return updated[questId] >= quest.target
    ? withBadges(addReward(advanced, quest.xp, quest.seeds))
    : advanced
}

export function isChestReady(state: GameState, dateKey = todayKey()): boolean {
  const progress = getDailyProgress(state, dateKey)
  return !progress.claimed && dailyQuests.every((quest) => progress[quest.id] >= quest.target)
}

export function claimChest(state: GameState, dateKey = todayKey()): GameState {
  if (!isChestReady(state, dateKey)) return state
  const current = getDailyProgress(state, dateKey)
  return {
    ...state,
    dailyProgress: {
      ...state.dailyProgress,
      [dateKey]: { ...current, claimed: true },
    },
  }
}

export function recentDays(date: Date = new Date()): { key: string; label: string; isToday: boolean }[] {
  const labels = ['D', 'L', 'M', 'M', 'J', 'V', 'S']
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(date)
    day.setDate(day.getDate() - (6 - index))
    return {
      key: todayKey(day),
      label: labels[day.getDay()],
      isToday: index === 6,
    }
  })
}

export function evaluateBadges(state: GameState): string[] {
  const routineTotal = Object.values(state.completedRoutines).reduce((a, b) => a + b, 0)
  const earned: string[] = []
  if (routineTotal >= 1) earned.push('first-routine')
  if (routineTotal >= 3) earned.push('routine-3')
  if (state.emotionGood >= 5) earned.push('emotion-detective')
  if (state.breathCycles >= 6) earned.push('calm-master')
  if (state.streak >= 3) earned.push('streak-3')
  if (levelFromXp(state.xp) >= 5) earned.push('level-5')
  if (Object.values(state.dailyProgress).some((day) => day.claimed)) earned.push('daily-hero')
  return earned
}

export function recordRoutineCompletion(state: GameState, routineId: string): GameState {
  const prev = state.completedRoutines?.[routineId] ?? 0
  const next = { ...state, completedRoutines: { ...state.completedRoutines, [routineId]: prev + 1 } }
  return withBadges(next)
}

export function withBadges(state: GameState): GameState {
  const earned = evaluateBadges(state)
  const added = earned.filter((id) => !state.badges.includes(id))
  if (added.length === 0) return state
  return { ...state, badges: [...state.badges, ...added] }
}

export function badgeById(id: string) {
  return badges.find((badge) => badge.id === id)
}
