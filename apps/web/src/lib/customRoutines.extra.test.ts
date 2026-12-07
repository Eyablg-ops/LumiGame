import { describe, expect, it } from 'vitest'
import { validateCustomRoutine } from './customRoutines'

describe('customRoutines extra', () => {
  it('refuse nom vide', () => {
    const errors = validateCustomRoutine({
      name: '   ',
      steps: [
        { id: 'a', label: 'Un', order: 1 },
        { id: 'b', label: 'Deux', order: 2 },
        { id: 'c', label: 'Trois', order: 3 },
      ],
    })
    expect(errors.some((e) => e.field === 'name')).toBe(true)
  })
  it('refuse ids en double', () => {
    const errors = validateCustomRoutine({
      name: 'Ok',
      steps: [
        { id: 'a', label: 'Un', order: 1 },
        { id: 'a', label: 'Deux', order: 2 },
        { id: 'c', label: 'Trois', order: 3 },
      ],
    })
    expect(errors.length).toBeGreaterThan(0)
  })
})
