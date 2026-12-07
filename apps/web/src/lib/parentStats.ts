import { badges } from '../data/catalog'
import { emptyDayUsage, levelFromXp, todayKey } from './progression'
import type { ActivityKind, EmotionKey, GameState } from '../types'

export interface UsageDayRow {
  key: string
  label: string
  dateLabel: string
  sessions: number
  completed: Record<ActivityKind, number>
  activities: number
  xpEarned: number
  mood: import('../types').MoodKey | null
  isToday: boolean
}

export interface ParentStats {
  activeDays: number
  sessionsWeek: number
  activitiesWeek: number
  xpWeek: number
  streak: number
  level: number
  badgesEarned: number
  badgesTotal: number
  totals: Record<ActivityKind, number>
  moodCounts: Record<import('../types').MoodKey, number>
  week: UsageDayRow[]
  month: UsageDayRow[]
}

const weekdayLabels = ['D', 'L', 'M', 'M', 'J', 'V', 'S']

function buildRows(state: GameState, count: number, date: Date): UsageDayRow[] {
  const formatter = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  return Array.from({ length: count }, (_, index) => {
    const day = new Date(date)
    day.setHours(12, 0, 0, 0)
    day.setDate(day.getDate() - (count - 1 - index))
    const key = todayKey(day)
    const usage = state.usage?.[key] ?? emptyDayUsage()
    const completed = { ...usage.completed }
    return {
      key,
      label: count <= 7 ? weekdayLabels[day.getDay()] : '',
      dateLabel: formatter.format(day),
      sessions: usage.sessions,
      completed,
      activities: completed.routine + completed.emotion + completed.calm,
      xpEarned: usage.xpEarned,
      mood: (state.moodCheckins?.[key] ?? null) as UsageDayRow['mood'],
      isToday: index === count - 1,
    }
  })
}

function sumActivities(rows: UsageDayRow[]): number {
  return rows.reduce((total, row) => total + row.activities, 0)
}

export function buildParentStats(state: GameState, date: Date = new Date()): ParentStats {
  const week = buildRows(state, 7, date)
  const month = buildRows(state, 28, date)
  const usageDays = Object.values(state.usage ?? {})
  const totals: Record<ActivityKind, number> = { routine: 0, emotion: 0, calm: 0 }
  const moodCounts: Record<EmotionKey, number> = { joie: 0, tristesse: 0, peur: 0, colere: 0, calme: 0, fatigue: 0, surprise: 0 }

  for (const day of usageDays) {
    totals.routine += day.completed?.routine ?? 0
    totals.emotion += day.completed?.emotion ?? 0
    totals.calm += day.completed?.calm ?? 0
  }

  const legacyRoutines = Object.values(state.completedRoutines ?? {}).reduce((total, value) => total + value, 0)
  totals.routine = Math.max(totals.routine, legacyRoutines)
  totals.emotion = Math.max(totals.emotion, state.emotionAttempts ?? 0)
  totals.calm = Math.max(totals.calm, state.breathCycles ?? 0)

  for (const mood of Object.values(state.moodCheckins ?? {})) {
    if (mood in moodCounts) moodCounts[mood] += 1
  }

  const activeDays = Math.max(
    usageDays.filter((day) => day.sessions > 0 || (day.completed?.routine ?? 0) + (day.completed?.emotion ?? 0) + (day.completed?.calm ?? 0) > 0).length,
    state.lastPlayedDate ? 1 : 0,
  )

  return {
    activeDays,
    sessionsWeek: week.reduce((total, row) => total + row.sessions, 0),
    activitiesWeek: sumActivities(week),
    xpWeek: week.reduce((total, row) => total + row.xpEarned, 0),
    streak: state.streak ?? 0,
    level: levelFromXp(state.xp),
    badgesEarned: state.badges.length,
    badgesTotal: badges.length,
    totals,
    moodCounts,
    week,
    month,
  }
}

export function usageLevel(row: UsageDayRow): number {
  if (row.sessions === 0 && row.activities === 0) return 0
  const volume = row.sessions + row.activities
  if (volume <= 2) return 1
  if (volume <= 4) return 2
  return 3
}
