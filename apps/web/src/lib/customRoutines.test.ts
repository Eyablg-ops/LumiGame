import { describe, expect, it } from 'vitest'
import {
  validateCustomRoutine,
  sortCustomSteps,
  CUSTOM_STEP_MIN,
  CUSTOM_STEP_MAX,
} from './customRoutines'

describe('customRoutines validation', () => {
  it('refuse moins de 3 étapes', () => {
    const errors = validateCustomRoutine({
      name: 'Matin',
      steps: [
        { id: 'a', label: 'Levée', order: 1 },
        { id: 'b', label: 'Dent', order: 2 },
      ],
    })
    expect(errors.some((e) => e.message.includes(String(CUSTOM_STEP_MIN)))).toBe(true)
  })

  it('refuse plus de 6 étapes', () => {
    const steps = Array.from({ length: 7 }, (_, i) => ({ id: `s${i}`, label: `Étape ${i + 1}`, order: i + 1 }))
    const errors = validateCustomRoutine({ name: 'Longue', steps })
    expect(errors.some((e) => e.message.includes(String(CUSTOM_STEP_MAX)))).toBe(true)
  })

  it('accepte 3-6 étapes valides et trie', () => {
    const steps = [
      { id: 'c', label: 'Trois', order: 3 },
      { id: 'a', label: 'Un', order: 1 },
      { id: 'b', label: 'Deux', order: 2 },
    ]
    const errors = validateCustomRoutine({ name: 'Ma routine', steps })
    expect(errors).toEqual([])
    expect(sortCustomSteps(steps).map((s) => s.id)).toEqual(['a', 'b', 'c'])
  })
})
