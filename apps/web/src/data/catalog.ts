import type { Badge, Character, Decoration, EmotionKey, EmotionQuestion, Routine, Screen } from '../types'

export const characters: Character[] = [
  {
    id: 'lumi',
    name: 'Lumi',
    species: 'Petite lumière',
    personality: 'Curieux',
    tagline: 'J’aime découvrir de nouvelles choses.',
    color: '#f6d889',
    secondary: '#fff3c4',
    accent: '#e8b64a',
    emoji: '✨',
    feature: 'glow',
  },
  {
    id: 'pip',
    name: 'Pip',
    species: 'Renard malin',
    personality: 'Joueur',
    tagline: 'Je trouve toujours une idée rigolote.',
    color: '#f0b27e',
    secondary: '#ffe0c2',
    accent: '#d98242',
    emoji: '🦊',
    feature: 'ears',
  },
  {
    id: 'moka',
    name: 'Moka',
    species: 'Chouette sage',
    personality: 'Calme',
    tagline: 'J’écoute avant de répondre.',
    color: '#c3b1e1',
    secondary: '#e8dcf7',
    accent: '#8f74bd',
    emoji: '🦉',
    feature: 'owl',
  },
  {
    id: 'nino',
    name: 'Nino',
    species: 'Dragon doux',
    personality: 'Courageux',
    tagline: 'Je suis brave, même quand c’est difficile.',
    color: '#9fd3a5',
    secondary: '#d8f0d9',
    accent: '#5fa66a',
    emoji: '🐲',
    feature: 'spikes',
  },
  {
    id: 'lila',
    name: 'Lila',
    species: 'Lapine tendre',
    personality: 'Douce',
    tagline: 'J’aime les câlins et les fleurs.',
    color: '#f3bfd0',
    secondary: '#ffe1eb',
    accent: '#d987a5',
    emoji: '🐰',
    feature: 'bunny',
  },
  {
    id: 'pixel',
    name: 'Pixel',
    species: 'Robot brillant',
    personality: 'Logique',
    tagline: 'J’aime comprendre comment ça marche.',
    color: '#9fc9e8',
    secondary: '#d9ecf8',
    accent: '#5f93bd',
    emoji: '🤖',
    feature: 'robot',
  },
]

export function characterById(id: string): Character {
  return characters.find((character) => character.id === id) ?? characters[0]
}

export const routines: Routine[] = [
  {
    id: 'matin',
    title: 'Ma routine du matin',
    icon: '🌅',
    steps: [
      { id: 'reveil', label: 'Me réveiller', image: '/images/reveil.png', order: 1, pictogram: '/images/arasaac/routine-reveil.png' },
      { id: 'toilettes', label: 'Aller aux toilettes', image: '/images/toilettes.png', order: 2, pictogram: '/images/arasaac/routine-toilettes.png' },
      { id: 'habits', label: "M'habiller", image: '/images/habits.png', order: 3, pictogram: '/images/arasaac/routine-habits.png' },
      { id: 'dejeuner', label: 'Petit-déjeuner', image: '/images/dejeuner.png', order: 4, pictogram: '/images/arasaac/routine-dejeuner.png' },
      { id: 'dents', label: 'Brosser mes dents', image: '/images/dents.png', order: 5, pictogram: '/images/arasaac/routine-dents.png' },
    ],
  },
  {
    id: 'soir',
    title: 'Ma routine du soir',
    icon: '🌙',
    steps: [
      { id: 'bain', label: 'Prendre le bain', image: '/images/bain.png', order: 1, pictogram: '/images/arasaac/routine-bain.png' },
      { id: 'pyjama', label: 'Mettre le pyjama', image: '/images/pyjama.png', order: 2, pictogram: '/images/arasaac/routine-pyjama.png' },
      { id: 'dents-soir', label: 'Brosser mes dents', image: '/images/dents.png', order: 3, pictogram: '/images/arasaac/routine-dents.png' },
      { id: 'histoire', label: 'Lire une histoire', image: '/images/histoire.png', order: 4, pictogram: '/images/arasaac/routine-histoire.png' },
      { id: 'dormir', label: 'Dormir', image: '/images/dormir.png', order: 5, pictogram: '/images/arasaac/routine-dormir.png' },
    ],
  },
]

export const emotions: Record<EmotionKey, { label: string; icon: string; color: string; pictogram?: string }> = {
  joie: { label: 'Joie', icon: '😊', color: '#f6d889', pictogram: '/images/arasaac/mood-joie.png' },
  tristesse: { label: 'Tristesse', icon: '😢', color: '#a8c8e8', pictogram: '/images/arasaac/mood-tristesse.png' },
  peur: { label: 'Peur', icon: '😨', color: '#cec4e8', pictogram: '/images/arasaac/mood-peur.png' },
  colere: { label: 'Colère', icon: '😠', color: '#f0c4c4', pictogram: '/images/arasaac/mood-colere.png' },
  calme: { label: 'Calme', icon: '😌', color: '#b2d8b2', pictogram: '/images/arasaac/mood-calme.png' },
  fatigue: { label: 'Fatigue', icon: '😴', color: '#ded8d0', pictogram: '/images/arasaac/mood-fatigue.png' },
  surprise: { label: 'Surprise', icon: '😮', color: '#f3c9a8' },
}

export const emotionKeys = Object.keys(emotions) as EmotionKey[]

export const moodCheckinKeys: EmotionKey[] = ['joie', 'tristesse', 'peur', 'colere', 'calme', 'fatigue']

export const questions: EmotionQuestion[] = [
  {
    situation: "Lina reçoit un cadeau pour son anniversaire.",
    answer: 'joie',
    choices: ['joie', 'tristesse', 'peur', 'fatigue'],
  },
  {
    situation: "Le ballon de Sami s'est envolé très loin.",
    answer: 'tristesse',
    choices: ['calme', 'tristesse', 'joie', 'colere'],
  },
  {
    situation: 'Un gros chien aboie très fort près de Noé.',
    answer: 'peur',
    choices: ['joie', 'calme', 'peur', 'surprise'],
  },
  {
    situation: 'Quelqu\'un a cassé la tour de cubes de Lina.',
    answer: 'colere',
    choices: ['colere', 'calme', 'joie', 'fatigue'],
  },
  {
    situation: "Sami est allongé dans l'herbe et regarde les nuages.",
    answer: 'calme',
    choices: ['peur', 'colere', 'calme', 'tristesse'],
  },
  {
    situation: 'Noé fait un câlin à son chat.',
    answer: 'joie',
    choices: ['tristesse', 'joie', 'colere', 'surprise'],
  },
]

export const badges: Badge[] = [
  { id: 'first-routine', title: 'Premier pas', description: 'Terminer une routine', icon: '🌱' },
  { id: 'routine-3', title: 'En route !', description: 'Terminer 3 routines', icon: '🚀' },
  { id: 'emotion-detective', title: 'Détective des émotions', description: 'Trouver 5 bonnes émotions', icon: '🔍' },
  { id: 'calm-master', title: 'Maître du calme', description: 'Faire 6 cycles de respiration', icon: '🧘' },
  { id: 'streak-3', title: 'Belle série', description: 'Jouer 3 jours de suite', icon: '🔥' },
  { id: 'level-5', title: 'Lumi rayonne', description: 'Atteindre le niveau 5', icon: '✨' },
  { id: 'daily-hero', title: 'Journée parfaite', description: 'Réussir les 3 quêtes du jour', icon: '🏆' },
]

export const decorations: Decoration[] = [
  { id: 'arc-en-ciel', name: 'Arc-en-ciel', icon: '🌈', cost: 8 },
  { id: 'ballons', name: 'Ballons', icon: '🎈', cost: 12 },
  { id: 'etoiles', name: 'Étoiles', icon: '⭐', cost: 16 },
  { id: 'papillons', name: 'Papillons', icon: '🦋', cost: 20 },
]

export const stageNames = ['Graine', 'Pousse', 'Bourgeon', 'Fleur', 'Arbre lumineux']

export const dailyQuests: { id: 'routine' | 'emotion' | 'calm'; label: string; icon: string; xp: number; seeds: number; target: number; screen: Screen }[] = [
  { id: 'routine', label: 'Faire une routine', icon: '📋', xp: 20, seeds: 3, target: 1, screen: 'routine' },
  { id: 'emotion', label: 'Trouver 3 émotions', icon: '🎭', xp: 25, seeds: 4, target: 3, screen: 'emotion' },
  { id: 'calm', label: 'Respirer 3 fois avec ton compagnon', icon: '🫧', xp: 15, seeds: 3, target: 3, screen: 'calm' },
]

export const roadmapMilestones = [
  { title: 'Histoires enregistrées', description: 'Écouter les histoires avec une voix douce.', status: 'En cours', icon: '🔊' },
  { title: 'Calendrier visuel', description: 'Voir sa semaine en pictogrammes.', status: 'À venir', icon: '📅' },
  { title: 'Rapport éducateur', description: 'Un résumé hebdomadaire à exporter.', status: 'À venir', icon: '📄' },
]
