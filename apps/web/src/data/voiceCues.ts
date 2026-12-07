export interface VoiceCue {
  id: string
  parentLabel: string
  suggestedPhrase: string
}

export const voiceCues: VoiceCue[] = [
  { id: 'welcome', parentLabel: 'Accueil', suggestedPhrase: 'Bonjour, on commence ?' },
  { id: 'routine-instruction', parentLabel: 'Consigne de routine', suggestedPhrase: 'Mets les images dans l’ordre.' },
  { id: 'success', parentLabel: 'Réussite', suggestedPhrase: 'Bravo, bien joué.' },
  { id: 'retry', parentLabel: 'Nouvel essai', suggestedPhrase: 'On réessaie ensemble.' },
  { id: 'breath-in', parentLabel: 'Respiration inspire', suggestedPhrase: 'Inspire doucement.' },
  { id: 'breath-hold', parentLabel: 'Respiration retiens', suggestedPhrase: 'Retiens un petit instant.' },
  { id: 'breath-out', parentLabel: 'Respiration souffle', suggestedPhrase: 'Souffle lentement.' },
  { id: 'refuge', parentLabel: 'Refuge', suggestedPhrase: 'Je suis là.' },
]

export function getVoiceCueById(id: string): VoiceCue | undefined {
  return voiceCues.find((c) => c.id === id)
}
