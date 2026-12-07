import type { SensoryProfile, Settings } from '../types'

export type SensoryPreset = Omit<Settings, 'sensoryProfile' | 'showRefugeButton' | 'useParentVoice'>

export const sensoryProfileLabels: Record<SensoryProfile, string> = {
  gentle: 'Doux',
  contrast: 'Contrasté',
  easyReading: 'Lecture facilitée',
  custom: 'Personnalisé',
}

export const sensoryPresets: Record<Exclude<SensoryProfile, 'custom'>, SensoryPreset> = {
  gentle: {
    sound: false,
    narration: true,
    reducedMotion: true,
    highContrast: false,
    slowBreathing: true,
    dyslexiaFont: false,
  },
  contrast: {
    sound: true,
    narration: true,
    reducedMotion: false,
    highContrast: true,
    slowBreathing: false,
    dyslexiaFont: false,
  },
  easyReading: {
    sound: true,
    narration: true,
    reducedMotion: false,
    highContrast: false,
    slowBreathing: false,
    dyslexiaFont: true,
  },
}

export function applySensoryProfile(profile: SensoryProfile): SensoryPreset {
  if (profile === 'custom') {
    return sensoryPresets.easyReading
  }
  return sensoryPresets[profile]
}
