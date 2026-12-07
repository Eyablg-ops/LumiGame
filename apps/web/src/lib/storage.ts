import { createInitialState } from './progression'
import type { GameState } from '../types'

const STORAGE_KEY = 'lumi-quest-save-v2'

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw) as Partial<GameState>
    const initial = createInitialState()
    const mergedSettings = { ...initial.settings, ...parsed.settings }
    if (typeof mergedSettings.dyslexiaFont !== 'boolean') mergedSettings.dyslexiaFont = false
    if (typeof mergedSettings.showRefugeButton !== 'boolean') mergedSettings.showRefugeButton = true
    if (typeof (mergedSettings as { useParentVoice?: boolean }).useParentVoice !== 'boolean') (mergedSettings as { useParentVoice: boolean }).useParentVoice = true
    if (mergedSettings.sensoryProfile !== 'gentle' && mergedSettings.sensoryProfile !== 'contrast' && mergedSettings.sensoryProfile !== 'easyReading' && mergedSettings.sensoryProfile !== 'custom') {
      mergedSettings.sensoryProfile = 'custom'
    }
    const rawCustom = Array.isArray(parsed.customRoutines) ? parsed.customRoutines : []
    const customRoutines = rawCustom
      .map((r: any) => {
        if (!r || typeof r !== 'object') return null
        if (typeof r.id !== 'string' || typeof r.name !== 'string' || typeof r.icon !== 'string') return null
        if (!Array.isArray(r.steps)) return null
        const steps = r.steps
          .map((s: any) => {
            if (!s || typeof s !== 'object') return null
            if (typeof s.id !== 'string' || typeof s.label !== 'string' || typeof s.order !== 'number') return null
            return { id: s.id, label: s.label, order: s.order, photoId: typeof s.photoId === 'string' ? s.photoId : undefined }
          })
          .filter(Boolean) as any[]
        if (steps.length < 3 || steps.length > 6) return null
        return { id: r.id, name: r.name, icon: r.icon, steps }
      })
      .filter(Boolean) as GameState['customRoutines']
    return {
      ...initial,
      ...parsed,
      version: 3,
      dailyProgress: { ...initial.dailyProgress, ...parsed.dailyProgress },
      usage: { ...initial.usage, ...parsed.usage },
      moodCheckins: { ...initial.moodCheckins, ...parsed.moodCheckins },
      customRoutines,
      settings: mergedSettings,
    }
  } catch {
    return createInitialState()
  }
}

export function saveState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Mode privé ou stockage plein : le jeu reste jouable en mémoire.
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Rien à faire.
  }
}
