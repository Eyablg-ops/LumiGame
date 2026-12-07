import { describe, expect, it } from 'vitest'
import { reactionForMood } from './companionReactions'

const moods = ['joie', 'tristesse', 'peur', 'colere', 'calme', 'fatigue', 'surprise'] as const
const forbidden = ['triste', 'colere', 'colère', 'anxieux', 'anxieuse', 'peur']

describe('reactionForMood', () => {
  it('returns a non-empty sentence for each emotion', () => {
    for (const mood of moods) {
      const reaction = reactionForMood(mood, false)
      expect(reaction.speech).toBeTruthy()
      expect(reaction.speech?.trim().length).toBeGreaterThan(0)
    }
  })

  it('never uses digits or forbidden child-labeling terms', () => {
    for (const mood of moods) {
      const reaction = reactionForMood(mood, false)
      const text = (reaction.speech ?? '').toLowerCase()
      expect(text).not.toMatch(/\d/)
      for (const word of forbidden) {
        expect(text).not.toContain(word)
      }
    }
  })

  it('keeps existing behavior when mood is null', () => {
    expect(reactionForMood(null, false)).toEqual({ avatarMood: 'calm', speech: null })
  })

  it('keeps success priority when all activities are done', () => {
    expect(reactionForMood('tristesse', true)).toEqual({ avatarMood: 'happy', speech: null })
  })
})
