import type { EmotionKey, StoryScene } from '../types'

export interface StoryScript {
  title: string
  scenes: StoryScene[]
}

export const settingLabels: Record<StoryScene['setting'], string> = {
  parc: 'Au parc',
  maison: 'À la maison',
  chambre: 'Dans la chambre',
  ecole: 'À l’école',
  cabinet: 'Au cabinet',
  jardin: 'Dans le jardin',
}

export const storyScripts: StoryScript[] = [
  {
    title: 'Le cadeau surprise',
    scenes: [
      {
        id: 'cadeau-1',
        setting: 'maison',
        mood: 'surprise',
        pose: 'assise',
        caption: 'Un paquet attend sur la table.',
        props: ['cadeau'],
        companion: 'pres',
        sky: 'doux',
      },
      {
        id: 'cadeau-2',
        setting: 'maison',
        mood: 'joie',
        pose: 'surprise',
        caption: 'Le cadeau s’ouvre : quelle surprise !',
        props: ['cadeau', 'etoile'],
        companion: 'pres',
        sky: 'soleil',
      },
      {
        id: 'cadeau-3',
        setting: 'jardin',
        mood: 'joie',
        pose: 'debout',
        caption: 'Le bonheur se partage avec Lumi.',
        props: ['coeur', 'ballons'],
        companion: 'pres',
        sky: 'soleil',
      },
    ],
  },
  {
    title: 'Le ballon dans le ciel',
    scenes: [
      {
        id: 'ballon-1',
        setting: 'parc',
        mood: 'tristesse',
        pose: 'assise',
        caption: 'Le ballon s’envole très loin.',
        props: ['ballon'],
        companion: 'loin',
        sky: 'nuageux',
      },
      {
        id: 'ballon-2',
        setting: 'parc',
        mood: 'tristesse',
        pose: 'assise',
        caption: 'Lumi s’assoit à côté, sans rien demander.',
        props: ['ballon', 'mouchoir'],
        companion: 'pres',
        sky: 'nuageux',
      },
      {
        id: 'ballon-3',
        setting: 'parc',
        mood: 'calme',
        pose: 'assise',
        caption: 'Ensemble, ils regardent le ciel s’éclaircir.',
        props: ['coeur', 'soleil'],
        companion: 'pres',
        sky: 'doux',
      },
    ],
  },
  {
    title: 'Le gros chien',
    scenes: [
      {
        id: 'chien-1',
        setting: 'jardin',
        mood: 'peur',
        pose: 'debout',
        caption: 'Un gros chien aboie près du portail.',
        props: ['chien'],
        companion: 'loin',
        sky: 'nuageux',
      },
      {
        id: 'chien-2',
        setting: 'jardin',
        mood: 'peur',
        pose: 'assise',
        caption: 'Lumi se place à côté et respire doucement.',
        props: ['chien', 'coeur'],
        companion: 'pres',
        sky: 'nuageux',
      },
      {
        id: 'chien-3',
        setting: 'jardin',
        mood: 'calme',
        pose: 'debout',
        caption: 'Le bruit devient plus petit, le calme revient.',
        props: ['coeur', 'papillon'],
        companion: 'pres',
        sky: 'doux',
      },
    ],
  },
  {
    title: 'La tour de cubes',
    scenes: [
      {
        id: 'cubes-1',
        setting: 'ecole',
        mood: 'colere',
        pose: 'assise',
        caption: 'La tour de cubes est tombée.',
        props: ['cubes'],
        companion: 'loin',
        sky: 'doux',
      },
      {
        id: 'cubes-2',
        setting: 'ecole',
        mood: 'colere',
        pose: 'assise',
        caption: 'Lumi regarde la colère sans se presser.',
        props: ['cubes', 'coeur'],
        companion: 'pres',
        sky: 'doux',
      },
      {
        id: 'cubes-3',
        setting: 'ecole',
        mood: 'calme',
        pose: 'debout',
        caption: 'Une nouvelle tour peut commencer.',
        props: ['cubes', 'etoile'],
        companion: 'pres',
        sky: 'soleil',
      },
    ],
  },
  {
    title: 'Les nuages dans l’herbe',
    scenes: [
      {
        id: 'nuages-1',
        setting: 'parc',
        mood: 'calme',
        pose: 'allongee',
        caption: 'Allongé dans l’herbe, on regarde passer les nuages.',
        props: ['nuages'],
        companion: 'pres',
        sky: 'nuageux',
      },
      {
        id: 'nuages-2',
        setting: 'parc',
        mood: 'fatigue',
        pose: 'allongee',
        caption: 'Les paupières deviennent lourdes, doucement.',
        props: ['nuages', 'etoile'],
        companion: 'pres',
        sky: 'doux',
      },
      {
        id: 'nuages-3',
        setting: 'parc',
        mood: 'calme',
        pose: 'assise',
        caption: 'Un petit sourire revient, sans bruit.',
        props: ['coeur', 'soleil'],
        companion: 'pres',
        sky: 'soleil',
      },
    ],
  },
  {
    title: 'Le câlin du chat',
    scenes: [
      {
        id: 'chat-1',
        setting: 'maison',
        mood: 'joie',
        pose: 'assise',
        caption: 'Le chat vient faire un câlin.',
        props: ['chat'],
        companion: 'pres',
        sky: 'doux',
      },
      {
        id: 'chat-2',
        setting: 'maison',
        mood: 'joie',
        pose: 'assise',
        caption: 'Le cœur devient tout chaud.',
        props: ['chat', 'coeur'],
        companion: 'pres',
        sky: 'soleil',
      },
      {
        id: 'chat-3',
        setting: 'maison',
        mood: 'calme',
        pose: 'assise',
        caption: 'On reste un peu, bien au calme.',
        props: ['chat', 'etoile'],
        companion: 'pres',
        sky: 'doux',
      },
    ],
  },
]

export function storyScriptFor(index: number): StoryScript {
  return storyScripts[index % storyScripts.length]
}

export function avatarMoodFor(mood: EmotionKey): 'happy' | 'calm' | 'wow' {
  if (mood === 'surprise') return 'wow'
  if (mood === 'joie' || mood === 'colere') return 'happy'
  return 'calm'
}
