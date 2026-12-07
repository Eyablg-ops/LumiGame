import { describe, expect, it } from 'vitest'
import { calcResizedSize } from './customRoutinePhotos'

describe('calcResizedSize', () => {
  it('garde la taille si plus petite', () => {
    expect(calcResizedSize(400, 300, 600)).toEqual({ width: 400, height: 300 })
  })
  it('réduit paysage', () => {
    expect(calcResizedSize(1200, 600, 600)).toEqual({ width: 600, height: 300 })
  })
  it('réduit portrait', () => {
    expect(calcResizedSize(600, 1200, 600)).toEqual({ width: 300, height: 600 })
  })
})
