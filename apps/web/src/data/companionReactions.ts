import type { EmotionKey } from '../types'

export type AvatarMood = 'happy' | 'calm' | 'wow'

export interface CompanionReaction {
  avatarMood: AvatarMood
  speech: string | null
  hint?: 'routine' | 'emotion' | 'calm'
}

const moodReactions: Record<EmotionKey, CompanionReaction> = {
  joie: {
    avatarMood: 'happy',
    speech: 'Je suis content avec toi !',
  },
  tristesse: {
    avatarMood: 'calm',
    speech: 'Je suis là avec toi. On peut essayer une histoire douce ?',
    hint: 'emotion',
  },
  peur: {
    avatarMood: 'calm',
    speech: 'Je suis là avec toi. On peut respirer doucement ensemble ?',
    hint: 'calm',
  },
  colere: {
    avatarMood: 'calm',
    speech: 'Je reste avec toi. On peut faire une pause calme ensemble ?',
    hint: 'calm',
  },
  calme: {
    avatarMood: 'calm',
    speech: 'On est bien ensemble.',
  },
  fatigue: {
    avatarMood: 'calm',
    speech: 'Je suis là avec toi. On peut se reposer avec un moment calme ?',
    hint: 'calm',
  },
  surprise: {
    avatarMood: 'wow',
    speech: 'Oh ! On découvre ensemble !',
  },
}

export function reactionForMood(mood: EmotionKey | null, allDone: boolean): CompanionReaction {
  if (allDone) {
    return { avatarMood: 'happy', speech: null }
  }
  if (!mood) {
    return { avatarMood: 'calm', speech: null }
  }
  return moodReactions[mood]
}
