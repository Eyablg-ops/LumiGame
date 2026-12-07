import { describe, expect, it } from 'vitest'
import { applySensoryProfile, sensoryPresets } from './sensoryProfiles'

describe('sensoryProfiles', () => {
  it('applique les presets sans exposer showRefugeButton ni useParentVoice', () => {
    expect(applySensoryProfile('gentle')).toEqual(sensoryPresets.gentle)
    expect(applySensoryProfile('contrast')).toEqual(sensoryPresets.contrast)
    expect(applySensoryProfile('easyReading')).toEqual(sensoryPresets.easyReading)
    expect('showRefugeButton' in sensoryPresets.gentle).toBe(false)
    expect('showRefugeButton' in sensoryPresets.contrast).toBe(false)
    expect('showRefugeButton' in sensoryPresets.easyReading).toBe(false)
    expect('useParentVoice' in sensoryPresets.gentle).toBe(false)
    expect('useParentVoice' in sensoryPresets.contrast).toBe(false)
    expect('useParentVoice' in sensoryPresets.easyReading).toBe(false)
  })
})
