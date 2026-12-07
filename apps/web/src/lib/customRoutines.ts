import type { CustomRoutine, CustomRoutineStep } from '../types'

export const CUSTOM_ROUTINE_LIMIT = 4
export const CUSTOM_STEP_MIN = 3
export const CUSTOM_STEP_MAX = 6
export const CUSTOM_ROUTINE_NAME_MAX = 24
export const CUSTOM_STEP_LABEL_MAX = 30

export interface RoutineValidationError {
  field: string
  message: string
}

export function normalizeCustomRoutineName(name: string): string {
  return name.trim().slice(0, CUSTOM_ROUTINE_NAME_MAX)
}

export function normalizeCustomStepLabel(label: string): string {
  return label.trim().slice(0, CUSTOM_STEP_LABEL_MAX)
}

export function validateCustomRoutine(routine: Pick<CustomRoutine, 'name' | 'steps'>): RoutineValidationError[] {
  const errors: RoutineValidationError[] = []
  const name = normalizeCustomRoutineName(routine.name)
  if (!name) errors.push({ field: 'name', message: 'Donne un nom à la routine.' })
  if (!Array.isArray(routine.steps)) {
    errors.push({ field: 'steps', message: 'Ajoute des étapes.' })
    return errors
  }
  if (routine.steps.length < CUSTOM_STEP_MIN) errors.push({ field: 'steps', message: `Ajoute au moins ${CUSTOM_STEP_MIN} étapes.` })
  if (routine.steps.length > CUSTOM_STEP_MAX) errors.push({ field: 'steps', message: `Pas plus de ${CUSTOM_STEP_MAX} étapes.` })
  const ids = new Set<string>()
  for (const step of routine.steps) {
    if (!step.id || ids.has(step.id)) errors.push({ field: 'steps', message: 'Étapes répétées. Réessaie.' })
    ids.add(step.id)
    const label = normalizeCustomStepLabel(step.label ?? '')
    if (!label) errors.push({ field: 'steps', message: 'Chaque étape a besoin d’un nom.' })
  }
  const orders = routine.steps.map((s) => s.order).sort((a, b) => a - b)
  for (let i = 0; i < orders.length; i += 1) {
    if (orders[i] !== i + 1) {
      errors.push({ field: 'steps', message: 'Les étapes doivent être dans l’ordre.' })
      break
    }
  }
  return errors
}

export function sortCustomSteps(steps: CustomRoutineStep[]): CustomRoutineStep[] {
  return [...steps].sort((a, b) => a.order - b.order)
}

export function nextExpectedCustomOrder(placedCount: number): number {
  return placedCount + 1
}
