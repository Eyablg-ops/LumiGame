import { useEffect, useRef, useState } from 'react'
import { getCoach } from '../lib/api'
import { useNarration } from '../hooks/useNarration'
import { playChime } from '../lib/sound'
import type { CoachSuggestion, EmotionKey, GameState, QuestId, Screen } from '../types'

interface Props {
  state: GameState
  onReward: (xp: number, seeds: number, message: string) => void
  onBreathCycle: () => void
  onQuestProgress: (questId: QuestId, amount?: number) => void
  onNavigate: (screen: Screen) => void
  childClipIds: string[]
}

export function CalmScreen({ state, onReward, onBreathCycle, onQuestProgress, onNavigate, childClipIds }: Props) {
  const emotion: EmotionKey = 'calme'
  const [coach, setCoach] = useState<CoachSuggestion | null>(null)
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const lastCycles = useRef(0)
  const narration = useNarration(state.settings.narration, state.settings.useParentVoice, childClipIds)
  const lastPhaseKeyRef = useRef('')
  const playCueRef = useRef(narration.playCue)
  playCueRef.current = narration.playCue

  const inhale = state.settings.slowBreathing ? 5 : 4
  const hold = 2
  const exhale = state.settings.slowBreathing ? 6 : 4
  const total = inhale + hold + exhale
  const cycles = Math.floor(elapsed / total)
  const inCycle = elapsed % total
  const phase = inCycle < inhale ? 'Inspire' : inCycle < inhale + hold ? 'Retiens' : 'Souffle'
  const progress = inCycle < inhale
    ? inCycle / inhale
    : inCycle < inhale + hold
      ? 1
      : 1 - (inCycle - inhale - hold) / exhale

  useEffect(() => {
    let cancelled = false
    void getCoach(emotion, 'Avant une séance de respiration', state.settings.reducedMotion)
      .then((suggestion) => { if (!cancelled) setCoach(suggestion) })
    return () => { cancelled = true }
  }, [emotion, state.settings.reducedMotion])

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => setElapsed((value) => value + 0.1), 100)
    return () => window.clearInterval(timer)
  }, [running])

  useEffect(() => {
    if (cycles <= lastCycles.current) return
    lastCycles.current = cycles
    onBreathCycle()
    onQuestProgress('calm', 1)
    if (cycles === 3) onReward(15, 3, 'Bravo ! Ta bulle est apaisée ✨')
  }, [cycles, onBreathCycle, onQuestProgress, onReward])

  useEffect(() => {
    if (!running) {
      lastPhaseKeyRef.current = ''
      narration.stop()
      return
    }
    const cueId = phase === 'Inspire' ? 'breath-in' : phase === 'Retiens' ? 'breath-hold' : 'breath-out'
    const key = `${cycles}-${phase}`
    if (lastPhaseKeyRef.current === key) return
    lastPhaseKeyRef.current = key
    playCueRef.current(cueId)
    playChime('calm', state.settings.sound)
  }, [running, phase, cycles, narration.stop, state.settings.sound])

  useEffect(() => () => { narration.stop() }, [narration.stop])

  function reset() {
    setRunning(false)
    setElapsed(0)
    lastCycles.current = 0
    lastPhaseKeyRef.current = ''
    narration.stop()
  }

  return (
    <section className="screen">
      <button className="back-link" onClick={() => onNavigate('map')}>← Retour à l'accueil</button>
      <div className="screen-intro">
        <p className="eyebrow">Grotte du Calme</p>
        <h1>Respire avec la bulle de Lumi</h1>
        <p>Suis la bulle des yeux. Elle grandit : inspire. Elle rétrécit : souffle.</p>
      </div>

      <div className="calm-layout">
        <div className="panel bubble-panel">
          <div className="phase-label" aria-live="polite">{running ? phase : 'Quand tu veux'}</div>
          <div
            className={`breath-bubble breath-bubble--${phase.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}`}
            style={state.settings.reducedMotion ? undefined : { transform: `scale(${0.65 + progress * 0.5})` }}
          >
            <span aria-hidden>●</span>
          </div>
          <div className="breath-progress" role="img" aria-label="Progression des respirations">
            {Array.from({ length: 3 }).map((_, index) => (
              <span
                key={index}
                className={`breath-dot ${index < Math.min(cycles, 3) ? 'is-filled' : ''}`}
                aria-hidden
              />
            ))}
          </div>
          <div className="calm-controls">
            <button className="primary-button" onClick={() => setRunning(!running)}>
              {running ? 'Pause' : cycles === 0 ? 'Je commence' : 'Je reprends'}
            </button>
            <button className="ghost-button" onClick={reset}>Recommencer</button>
          </div>
        </div>

        {coach && (
          <div className="panel calm-tip">
            <p className="eyebrow">L'astuce de Lumi</p>
            <h2>{coach.title}</h2>
            <p>{coach.message}</p>
          </div>
        )}
      </div>
    </section>
  )
}
