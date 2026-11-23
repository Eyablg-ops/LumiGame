import { createInitialState } from './progression'
import type { GameState } from '../types'

const STORAGE_KEY = 'lumi-quest-save-v2'

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw) as Partial<GameState>
    const initial = createInitialState()
    return {
      ...initial,
      ...parsed,
      version: 3,
      dailyProgress: { ...initial.dailyProgress, ...parsed.dailyProgress },
      usage: { ...initial.usage, ...parsed.usage },
      settings: { ...initial.settings, ...parsed.settings },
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
