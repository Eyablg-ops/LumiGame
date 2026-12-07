export type EmotionKey =
  | 'joie'
  | 'tristesse'
  | 'peur'
  | 'colere'
  | 'calme'
  | 'fatigue'
  | 'surprise'

export type MoodKey = EmotionKey

export type Screen = 'map' | 'routine' | 'emotion' | 'calm' | 'garden' | 'parent-gate' | 'parent' | 'profile' | 'refuge'

export type QuestId = 'routine' | 'emotion' | 'calm'
export type ActivityKind = QuestId

export interface Character {
  id: string
  name: string
  species: string
  personality: string
  tagline: string
  color: string
  secondary: string
  accent: string
  emoji: string
  feature: 'glow' | 'ears' | 'owl' | 'spikes' | 'bunny' | 'robot'
}

export interface DailyQuestProgress {
  routine: number
  emotion: number
  calm: number
  claimed: boolean
}

export interface RoutineStep {
  id: string
  label: string
  image: string
  order: number
  pictogram?: string
}

export interface Routine {
  id: string
  title: string
  icon: string
  steps: RoutineStep[]
}

export interface CustomRoutineStep {
  id: string
  label: string
  order: number
  photoId?: string
}

export interface CustomRoutine {
  id: string
  name: string
  icon: string
  steps: CustomRoutineStep[]
}

export interface EmotionQuestion {
  situation: string
  answer: EmotionKey
  choices: EmotionKey[]
}

export interface Badge {
  id: string
  title: string
  description: string
  icon: string
}

export interface Decoration {
  id: string
  name: string
  icon: string
  cost: number
}

export type SensoryProfile = 'gentle' | 'contrast' | 'easyReading' | 'custom'

export interface Settings {
  sound: boolean
  narration: boolean
  reducedMotion: boolean
  highContrast: boolean
  slowBreathing: boolean
  dyslexiaFont: boolean
  sensoryProfile: SensoryProfile
  showRefugeButton: boolean
  useParentVoice: boolean
}

export interface DayUsage {
  sessions: number
  completed: Record<ActivityKind, number>
  xpEarned: number
}

export interface UsageEvent {
  opened?: ActivityKind
  completed?: ActivityKind
  xpEarned?: number
}

export interface GameState {
  version: number
  onboarded: boolean
  characterId: string
  childName: string
  xp: number
  seeds: number
  streak: number
  lastPlayedDate: string | null
  badges: string[]
  completedRoutines: Record<string, number>
  emotionGood: number
  emotionAttempts: number
  breathCycles: number
  decorations: string[]
  dailyProgress: Record<string, DailyQuestProgress>
  usage: Record<string, DayUsage>
  moodCheckins: Record<string, MoodKey>
  customRoutines: CustomRoutine[]
  settings: Settings
}

export interface CoachSuggestion {
  strategy_id: string
  title: string
  message: string
  steps: string[]
  educator_note: string
  source: 'ai' | 'local'
}

export interface StoryScene {
  id: string
  setting: 'parc' | 'maison' | 'chambre' | 'ecole' | 'cabinet' | 'jardin'
  mood: EmotionKey
  pose: 'assise' | 'debout' | 'allongee' | 'surprise'
  caption: string
  props: string[]
  companion: 'pres' | 'loin'
  sky: 'doux' | 'nuageux' | 'soleil'
}

export interface Story {
  title: string
  paragraphs: string[]
  question: string
  source: 'ai' | 'local'
  scenes?: StoryScene[]
}

export interface Adaptation {
  choice_count: 2 | 3 | 4
  show_hints: boolean
  pacing: 'slow' | 'normal'
  reason: string
  source: 'ai' | 'local'
}

export interface PlaceResult {
  result: 'Correct' | 'NotYet' | 'AlreadyPlaced' | 'RoutineComplete'
  message: string
  placed: string[]
  nextExpected: string | null
  isComplete: boolean
  source: 'api' | 'local'
}
