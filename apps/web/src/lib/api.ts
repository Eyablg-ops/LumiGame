import { routines } from '../data/catalog'
import type { Adaptation, CoachSuggestion, EmotionKey, PlaceResult, Story } from '../types'

const AI_URL = import.meta.env.VITE_AI_API_URL || 'http://localhost:8000'
const RULES_URL = import.meta.env.VITE_RULES_API_URL || 'http://localhost:5100'
const TIMEOUT = 3500

async function post<T>(base: string, path: string, body: unknown): Promise<T | null> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT)
  try {
    const response = await fetch(`${base}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
    if (!response.ok) return null
    return (await response.json()) as T
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

function localCoach(emotion: EmotionKey, reducedMotion: boolean): CoachSuggestion {
  const map: Partial<Record<EmotionKey, Omit<CoachSuggestion, 'source'>>> = {
    peur: {
      strategy_id: 'souffle-bulle',
      title: 'Le souffle-bulle',
      message: 'Quand on a peur, souffler doucement aide le corps à se sentir en sécurité.',
      steps: ['Pose tes mains sur ton ventre.', 'Inspire comme pour gonfler une bulle.', 'Souffle lentement avec Lumi.'],
      educator_note: 'Respiration 4-2-4 simplifiée.',
    },
    colere: {
      strategy_id: 'pause-douce',
      title: 'La pause douce',
      message: 'Quand on est fâché, une pause douce aide à laisser passer la colère.',
      steps: ['Choisis un coussin.', 'Installe-toi avec Lumi.', 'Regarde la lumière monter et descendre.'],
      educator_note: 'Pause sensorielle sans consigne de performance.',
    },
    tristesse: {
      strategy_id: 'câlin-confort',
      title: 'Le câlin de Lumi',
      message: 'Quand on est triste, un câlin et des mots doux font du bien.',
      steps: ['Serre doucement Lumi.', 'Dis ce que tu ressens avec un mot.', 'Demande un câlin si tu veux.'],
      educator_note: 'Co-régulation : l’adulte reste disponible sans forcer le contact.',
    },
    joie: {
      strategy_id: 'partager-joie',
      title: 'Le soleil à partager',
      message: 'Quand on est joyeux, on peut partager cette lumière avec les autres.',
      steps: ['Pense à un moment heureux.', 'Raconte-le à Lumi.', 'Envoie un sourire à quelqu’un.'],
      educator_note: 'Renforce l’expression des émotions positives.',
    },
  }
  const base = map[emotion] ?? {
    strategy_id: 'souffle-bulle',
    title: 'Le souffle-bulle',
    message: 'On peut ralentir un peu et respirer avec Lumi.',
    steps: ['Assieds-toi confortablement.', 'Inspire doucement.', 'Souffle lentement trois fois.'],
    educator_note: 'Règle générale, à personnaliser avec l’éducateur.',
  }
  const steps = reducedMotion
    ? base.steps.filter((step) => !/lève|secoue|cours/i.test(step))
    : base.steps
  return { ...base, steps: steps.length ? steps : base.steps, source: 'local' }
}

function localStory(childName: string, emotion: EmotionKey, goal: string): Story {
  const intro: Partial<Record<EmotionKey, string>> = {
    joie: `${childName} a trouvé une petite lumière dans le jardin.`,
    tristesse: `${childName} avait le cœur un peu lourd, comme une éponge pleine d'eau.`,
    peur: `${childName} a entendu un grand bruit derrière la haie.`,
    colere: `${childName} a serré les poings, quelque chose n'allait pas du tout.`,
    calme: `${childName} était assis dans l'herbe, le vent racontait une histoire sans mots.`,
    fatigue: `${childName} avait les paupières lourdes après une grande journée.`,
    surprise: `${childName} a ouvert une boîte, une petite étoile en est sortie.`,
  }
  return {
    title: 'Lumi et le moment ' + emotion,
    paragraphs: [
      intro[emotion] ?? `${childName} marchait avec Lumi dans le jardin.`,
      `Lumi s'est assis à côté. Ensemble, ils ont trouvé un moyen doux pour ${goal}.`,
      `${childName} a souri : la journée devenait plus légère.`,
    ],
    question: `Quelle émotion se cache dans cette histoire ?`,
    source: 'local',
  }
}

function localAdapt(
  successRate: number,
  attempts: number,
  reducedMotion: boolean,
  level: number,
): Adaptation {
  const low = successRate < 0.6 || attempts >= 4
  const high = successRate >= 0.85 && attempts <= 2 && level >= 3
  return {
    choice_count: low ? 2 : high ? 4 : 3,
    show_hints: !high,
    pacing: reducedMotion || low ? 'slow' : 'normal',
    reason: low
      ? 'Quelques essais ont été difficiles : on simplifie et on affiche un indice.'
      : high
        ? 'Bravo ! On propose un peu plus de choix.'
        : 'On garde un rythme confortable avec un indice disponible.',
    source: 'local',
  }
}

export async function getCoach(
  emotion: EmotionKey,
  context: string,
  reducedMotion: boolean,
): Promise<CoachSuggestion> {
  const result = await post<CoachSuggestion>(AI_URL, '/coach/suggest', {
    emotion,
    context,
    age: 7,
    reduced_motion: reducedMotion,
  })
  return result ?? localCoach(emotion, reducedMotion)
}

export async function getStory(
  childName: string,
  emotion: EmotionKey,
  goal: string,
  level: number,
): Promise<Story> {
  const result = await post<Story>(AI_URL, '/story/generate', {
    child_name: childName,
    emotion,
    goal,
    level,
  })
  return result ?? localStory(childName, emotion, goal)
}

export async function getAdaptation(
  successRate: number,
  attempts: number,
  reducedMotion: boolean,
  level: number,
): Promise<Adaptation> {
  const result = await post<Adaptation>(AI_URL, '/adapt', {
    success_rate: successRate,
    attempts,
    reduced_motion: reducedMotion,
    current_level: level,
  })
  return result ?? localAdapt(successRate, attempts, reducedMotion, level)
}

export async function getAiMode(): Promise<string> {
  try {
    const response = await fetch(`${AI_URL}/health`, { signal: AbortSignal.timeout(TIMEOUT) })
    if (!response.ok) return 'hors ligne'
    const data = (await response.json()) as { ai?: string }
    return data.ai === 'openai' ? 'modèle de langage' : 'mode local'
  } catch {
    return 'hors ligne'
  }
}

export async function placeStep(
  routineId: string,
  sessionId: string,
  stepId: string,
  placed: string[],
): Promise<PlaceResult> {
  const result = await post<PlaceResult>(RULES_URL, `/routines/${routineId}/place`, {
    sessionId,
    stepId,
  })
  if (result) return { ...result, source: 'api' }

  const routine = routines.find((item) => item.id === routineId)
  const step = routine?.steps.find((item) => item.id === stepId)
  let outcome: PlaceResult['result'] = 'NotYet'
  if (!step) {
    outcome = 'NotYet'
  } else if (placed.includes(stepId)) {
    outcome = 'AlreadyPlaced'
  } else if (step.order === placed.length + 1) {
    outcome = placed.length + 1 === routine!.steps.length ? 'RoutineComplete' : 'Correct'
  }
  const next = routine?.steps.find((item) => !placed.includes(item.id) && item.order === placed.length + 1)
  const messages: Record<PlaceResult['result'], string> = {
    Correct: 'Bravo ! Une étape de plus.',
    NotYet: "Pas encore, regarde l'indice de Lumi.",
    AlreadyPlaced: 'Cette étape est déjà faite.',
    RoutineComplete: 'Routine terminée !',
  }
  return {
    result: outcome,
    message: messages[outcome],
    placed: outcome === 'Correct' || outcome === 'RoutineComplete' ? [...placed, stepId] : placed,
    nextExpected: next?.id ?? null,
    isComplete: outcome === 'RoutineComplete',
    source: 'local',
  }
}

export async function resetRoutine(routineId: string, sessionId: string): Promise<void> {
  await post(RULES_URL, `/routines/${routineId}/reset`, { sessionId })
}
