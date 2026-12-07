import { describe, expect, it } from 'vitest'
import { computePhotoIdsToDelete, upsertRoutineAtPosition } from './customRoutineOps'
import type { CustomRoutine } from '../types'

describe('customRoutineOps', () => {
  it('calcule les photoIds à supprimer (supprimées/remplacées)', () => {
    const existing: CustomRoutine = {
      id: 'r1', name: 'A', icon: '⭐',
      steps: [
        { id: 's1', label: '1', order: 1, photoId: 'p1' },
        { id: 's2', label: '2', order: 2, photoId: 'p2' },
        { id: 's3', label: '3', order: 3 },
      ]
    }
    const next: CustomRoutine = {
      id: 'r1', name: 'A', icon: '⭐',
      steps: [
        { id: 's1', label: '1', order: 1, photoId: 'p1-new' }, // replaced
        { id: 's2', label: '2b', order: 2 }, // removed photo
        // s3 removed
      ]
    }
    const toDel = computePhotoIdsToDelete(existing, next)
    expect(toDel.sort()).toEqual(['p1', 'p2'].sort())
  })

  it('remplace à la même position', () => {
    const list: CustomRoutine[] = [
      { id: 'r1', name: 'A', icon: '⭐', steps: [] as any },
      { id: 'r2', name: 'B', icon: '⭐', steps: [] as any },
    ]
    const updated: CustomRoutine = { id: 'r2', name: 'B2', icon: '🌟', steps: [] as any }
    const res = upsertRoutineAtPosition(list, updated)
    expect(res.map(r => r.id)).toEqual(['r1', 'r2'])
    expect(res[1].name).toBe('B2')
  })
})
