import type { EmotionKey, GameState } from '../types'
import { todayKey } from './progression'
import { routines as builtInRoutines, emotions } from '../data/catalog'

export type ReportPeriodDays = 7 | 28

export interface PeriodMoodCount {
  mood: EmotionKey
  label: string
  count: number
}

export interface RoutineAggregate {
  id: string
  name: string
  count: number
}

export interface ReportData {
  periodDays: ReportPeriodDays
  startKey: string
  endKey: string
  hasAnyActivity: boolean
  activityDays: number
  routinesTotal: number
  routinesBuiltIn: number
  routinesCustom: number
  routineBreakdown: RoutineAggregate[]
  storiesCount: number
  calmSessionsCount: number
  moodCounts: PeriodMoodCount[]
  moodMostFrequent: string | null
}

function dateKeyFromOffset(end: Date, offset: number): string {
  const d = new Date(end)
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() - offset)
  return todayKey(d)
}

export function computeReportData(state: GameState, periodDays: ReportPeriodDays, endDate: Date = new Date()): ReportData {
  const endKey = todayKey(endDate)
  const keys: string[] = []
  for (let i = periodDays - 1; i >= 0; i--) {
    keys.push(dateKeyFromOffset(endDate, i))
  }
  const startKey = keys[0] ?? endKey

  let activityDays = 0
  let storiesCount = 0
  let calmSessionsCount = 0
  const moodCountsMap = new Map<EmotionKey, number>()

  for (const k of keys) {
    const usage = state.usage?.[k]
    if (usage) {
      const dayActivity =
        usage.sessions > 0 ||
        (usage.completed?.routine ?? 0) > 0 ||
        (usage.completed?.emotion ?? 0) > 0 ||
        (usage.completed?.calm ?? 0) > 0
      if (dayActivity) activityDays += 1
      storiesCount += usage.completed?.emotion ?? 0
      calmSessionsCount += usage.completed?.calm ?? 0
    }
    const mood = state.moodCheckins?.[k]
    if (mood) moodCountsMap.set(mood, (moodCountsMap.get(mood) ?? 0) + 1)
  }

  let routinesInPeriod = 0
  for (const k of keys) {
    routinesInPeriod += state.usage?.[k]?.completed?.routine ?? 0
  }

  const routineBreakdown: RoutineAggregate[] = []
  const builtInById = new Map(builtInRoutines.map((r) => [r.id, r.title]))
  const customById = new Map((state.customRoutines ?? []).map((r) => [r.id, r.name]))

  for (const [id, c] of Object.entries(state.completedRoutines ?? {})) {
    if (!c || c <= 0) continue
    const name = builtInById.get(id) ?? customById.get(id) ?? 'Routine supprimée'
    routineBreakdown.push({ id, name, count: c })
  }

  const routinesBuiltIn = routineBreakdown.filter((r) => builtInById.has(r.id)).reduce((a, b) => a + b.count, 0)
  const routinesCustom = routineBreakdown.filter((r) => !builtInById.has(r.id)).reduce((a, b) => a + b.count, 0)

  const moodKeys: EmotionKey[] = ['joie', 'tristesse', 'peur', 'colere', 'calme', 'fatigue', 'surprise']
  const moodCounts: PeriodMoodCount[] = moodKeys.map((mood) => ({
    mood,
    label: emotions[mood].label,
    count: moodCountsMap.get(mood) ?? 0,
  }))

  const totalMood = moodCounts.reduce((a, b) => a + b.count, 0)
  let moodMostFrequent: string | null = null
  if (totalMood > 0) {
    const sorted = [...moodCounts].filter((m) => m.count > 0).sort((a, b) => b.count - a.count)
    if (sorted.length > 0) moodMostFrequent = sorted[0].label
  }

  const hasAnyActivity = activityDays > 0 || routinesInPeriod > 0 || storiesCount > 0 || calmSessionsCount > 0 || totalMood > 0

  return {
    periodDays,
    startKey,
    endKey,
    hasAnyActivity,
    activityDays,
    routinesTotal: routinesInPeriod,
    routinesBuiltIn,
    routinesCustom,
    routineBreakdown,
    storiesCount,
    calmSessionsCount,
    moodCounts,
    moodMostFrequent,
  }
}
