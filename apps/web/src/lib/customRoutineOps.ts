import type { CustomRoutine } from '../types'

export function computePhotoIdsToDelete(existing: CustomRoutine | undefined, next: CustomRoutine): string[] {
  if (!existing) return []
  const keep = new Set(next.steps.map((s) => s.photoId).filter((id): id is string => Boolean(id)))
  const toDelete: string[] = []
  for (const s of existing.steps) {
    if (s.photoId && !keep.has(s.photoId)) toDelete.push(s.photoId)
  }
  return toDelete
}

export function upsertRoutineAtPosition(list: CustomRoutine[], routine: CustomRoutine): CustomRoutine[] {
  const idx = list.findIndex((r) => r.id === routine.id)
  if (idx === -1) return [...list, routine]
  const copy = [...list]
  copy[idx] = routine
  return copy
}
