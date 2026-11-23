import { useEffect, useMemo, useRef, useState } from 'react'
import { routines } from '../data/catalog'
import { placeStep, resetRoutine } from '../lib/api'
import { levelFromXp } from '../lib/progression'
import type { GameState, PlaceResult, QuestId, Screen } from '../types'

interface Props {
  state: GameState
  onReward: (xp: number, seeds: number, message: string) => void
  onQuestProgress: (questId: QuestId, amount?: number) => void
  onNavigate: (screen: Screen) => void
}

function shuffle<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5)
}

export function RoutineScreen({ state, onReward, onQuestProgress, onNavigate }: Props) {
  const [routineId, setRoutineId] = useState(routines[0].id)
  const routine = routines.find((item) => item.id === routineId) ?? routines[0]
  const [placed, setPlaced] = useState<string[]>([])
  const [feedback, setFeedback] = useState('Choisis la première image de ta journée.')
  const [hint, setHint] = useState(false)
  const [busy, setBusy] = useState(false)
  const sessionId = useRef(`web-${Date.now()}-${Math.random().toString(36).slice(2)}`)

  const shuffled = useMemo(() => shuffle(routine.steps), [routine.steps])
  const nextStep = routine.steps.find((step) => step.order === placed.length + 1)
  const visible = useMemo(() => {
    const rest = shuffled.filter((step) => !placed.includes(step.id))
    const expected = routine.steps.find((step) => step.order === placed.length + 1)
    if (rest.length <= 4 || !expected) return rest
    const others = rest.filter((step) => step.id !== expected.id).slice(0, 3)
    return [expected, ...others].sort(() => Math.random() - 0.5)
  }, [shuffled, placed, routine.steps])

  useEffect(() => {
    setPlaced([])
    setHint(false)
    setFeedback('Choisis la première image de ta journée.')
    void resetRoutine(routineId, sessionId.current)
  }, [routineId])

  async function choose(stepId: string) {
    if (busy) return
    setBusy(true)
    const result: PlaceResult = await placeStep(routineId, sessionId.current, stepId, placed)
    setFeedback(result.message)
    setHint(false)
    if (result.result === 'Correct' || result.result === 'RoutineComplete') {
      setPlaced(result.placed)
      if (result.result === 'RoutineComplete') {
        onQuestProgress('routine', 1)
        onReward(30 + levelFromXp(state.xp) * 2, 5, 'Bravo ! Ta journée est en place ✨')
      }
    }
    setBusy(false)
  }

  return (
    <section className="screen">
      <button className="back-link" onClick={() => onNavigate('map')}>← Retour à l’accueil</button>
      <div className="screen-intro">
        <p className="eyebrow">Île des Routines</p>
        <h1>Mets les étapes dans l'ordre</h1>
        <p>Touche les images dans le bon ordre. Tu peux réessayer autant que tu veux.</p>
      </div>

      <div className="routine-tabs" role="tablist" aria-label="Choisir une routine">
        {routines.map((item) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={item.id === routineId}
            className={item.id === routineId ? 'tab tab--active' : 'tab'}
            onClick={() => setRoutineId(item.id)}
          >
            {item.icon} {item.title}
          </button>
        ))}
      </div>

      <div className="panel routine-panel">
        <div className="routine-progress" aria-label={`${placed.length} étapes sur ${routine.steps.length}`}>
          {routine.steps.map((step) => (
            <span
              key={step.id}
              className={`step-dot ${placed.includes(step.id) ? 'step-dot--done' : ''}`}
              title={step.label}
            >
              {placed.includes(step.id) ? '✓' : step.order}
            </span>
          ))}
        </div>

        <div className="feedback" role="status">{feedback}</div>

        <div className="step-cards">
          {visible.map((step) => (
            <button key={step.id} className="step-card" onClick={() => void choose(step.id)} disabled={busy}>
              <img src={step.image} alt="" width="72" height="72" />
              <span>{step.label}</span>
            </button>
          ))}
        </div>

        <div className="routine-footer">
          <button className="ghost-button" onClick={() => setHint(!hint)} disabled={!nextStep}>
            💡 {hint ? 'Masquer l’indice' : 'Un petit indice ?'}
          </button>
          {hint && nextStep && <span className="hint-text">Lumi pense que c’est : <strong>{nextStep.label}</strong></span>}
        </div>
      </div>
    </section>
  )
}
