import { useEffect, useMemo, useRef, useState } from 'react'
import { Pictogram } from '../components/Pictogram'
import { routines } from '../data/catalog'
import { placeStep, resetRoutine } from '../lib/api'
import { levelFromXp } from '../lib/progression'
import { getPhotoBlob } from '../lib/customRoutinePhotos'
import { sortCustomSteps } from '../lib/customRoutines'
import type { GameState, PlaceResult, QuestId, Screen } from '../types'
import { useNarration } from '../hooks/useNarration'

interface Props {
  state: GameState
  onReward: (xp: number, seeds: number, message: string) => void
  onQuestProgress: (questId: QuestId, amount?: number) => void
  onRoutineComplete: (routineId: string) => void
  onNavigate: (screen: Screen) => void
  childClipIds: string[]
}

function shuffle<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5)
}

export function RoutineScreen({ state, onReward, onQuestProgress, onRoutineComplete, onNavigate, childClipIds }: Props) {
  const customRoutines = state.customRoutines ?? []
  const allTabs = useMemo(() => [
    ...routines.map((r) => ({ id: r.id, label: r.title, icon: r.icon, kind: 'builtIn' as const })),
    ...customRoutines.map((r) => ({ id: r.id, label: r.name, icon: r.icon || '⭐', kind: 'custom' as const })),
  ], [customRoutines])
  const [routineId, setRoutineId] = useState(allTabs[0]?.id ?? routines[0].id)
  const builtIn = routines.find((item) => item.id === routineId)
  const custom = customRoutines.find((item) => item.id === routineId)
  const [placed, setPlaced] = useState<string[]>([])
  const [feedback, setFeedback] = useState('Choisis la première image de ta journée.')
  const [hint, setHint] = useState(false)
  const [busy, setBusy] = useState(false)
  const [customPhotoUrls, setCustomPhotoUrls] = useState<Record<string, string>>({})
  const sessionId = useRef(`web-${Date.now()}-${Math.random().toString(36).slice(2)}`)
  const photoUrlsRef = useRef<Record<string, string>>({})
  const narration = useNarration(state.settings.narration, state.settings.useParentVoice, childClipIds)
  const instructionPlayedRef = useRef(false)
  const playCueRef = useRef(narration.playCue)
  playCueRef.current = narration.playCue

  const customSteps = useMemo(() => (custom ? sortCustomSteps(custom.steps) : []), [custom])
  const stepsForPlay = useMemo(() => {
    if (builtIn) return builtIn.steps.map((s) => ({ id: s.id, label: s.label, order: s.order, image: s.image, pictogram: s.pictogram }))
    return customSteps.map((s) => ({ id: s.id, label: s.label, order: s.order, image: '', pictogram: undefined as string | undefined, photoId: s.photoId }))
  }, [builtIn, customSteps])

  const shuffled = useMemo(() => shuffle(stepsForPlay), [stepsForPlay, routineId])
  const nextStep = stepsForPlay.find((step) => step.order === placed.length + 1)
  const visible = useMemo(() => {
    const rest = shuffled.filter((step) => !placed.includes(step.id))
    const expected = stepsForPlay.find((step) => step.order === placed.length + 1)
    if (rest.length <= 4 || !expected) return rest
    const others = rest.filter((step) => step.id !== expected.id).slice(0, 3)
    return [expected, ...others].sort(() => Math.random() - 0.5)
  }, [shuffled, placed, stepsForPlay])

  useEffect(() => {
    setPlaced([])
    setHint(false)
    setFeedback(builtIn ? 'Choisis la première image de ta journée.' : 'Choisis la première image.')
    instructionPlayedRef.current = false
    narration.stop()
    if (builtIn) void resetRoutine(routineId, sessionId.current)
  }, [routineId, builtIn])

  useEffect(() => {
    if (instructionPlayedRef.current) return
    instructionPlayedRef.current = true
    playCueRef.current('routine-instruction')
  }, [routineId, builtIn])

  useEffect(() => {
    if (!custom) {
      Object.values(photoUrlsRef.current).forEach((u) => URL.revokeObjectURL(u))
      photoUrlsRef.current = {}
      setCustomPhotoUrls({})
      return
    }
    let cancelled = false
    const urls: Record<string, string> = {}
    ;(async () => {
      for (const s of custom.steps) {
        if (!s.photoId) continue
        const blob = await getPhotoBlob(s.photoId)
        if (cancelled) break
        if (blob) urls[s.id] = URL.createObjectURL(blob)
      }
      if (!cancelled) {
        Object.values(photoUrlsRef.current).forEach((u) => URL.revokeObjectURL(u))
        photoUrlsRef.current = urls
        setCustomPhotoUrls(urls)
      } else {
        Object.values(urls).forEach((u) => URL.revokeObjectURL(u))
      }
    })()
    return () => {
      cancelled = true
    }
  }, [custom?.id])

  useEffect(() => {
    return () => {
      Object.values(photoUrlsRef.current).forEach((u) => URL.revokeObjectURL(u))
      photoUrlsRef.current = {}
    }
  }, [])

  async function choose(stepId: string) {
    if (busy) return
    setBusy(true)
    if (builtIn) {
      const result: PlaceResult = await placeStep(routineId, sessionId.current, stepId, placed)
      setFeedback(result.message)
      setHint(false)
      if (result.result === 'Correct' || result.result === 'RoutineComplete') {
        setPlaced(result.placed)
        if (result.result === 'RoutineComplete') {
          narration.playCue('success')
          onQuestProgress('routine', 1)
          onRoutineComplete(routineId)
          onReward(30 + levelFromXp(state.xp) * 2, 5, 'Bravo ! Ta journée est en place ✨')
        }
      } else {
        narration.playCue('retry')
      }
    } else {
      const expected = stepsForPlay.find((s) => s.order === placed.length + 1)
      if (!expected) { setBusy(false); return }
      if (stepId === expected.id) {
        const nextPlaced = [...placed, stepId]
        setPlaced(nextPlaced)
        setHint(false)
        if (nextPlaced.length === stepsForPlay.length) {
          setFeedback('Bravo !')
          narration.playCue('success')
          onQuestProgress('routine', 1)
          onRoutineComplete(routineId)
          onReward(30 + levelFromXp(state.xp) * 2, 5, 'Bravo ! Ta journée est en place ✨')
        } else {
          setFeedback('Bravo ! Une étape de plus.')
        }
      } else {
        narration.playCue('retry')
        setFeedback('Pas encore, essaie encore.')
        setHint(false)
      }
    }
    setBusy(false)
  }

  // title kept for potential future use
  void (builtIn ? builtIn.title : (custom?.name ?? 'Routine'))

  return (
    <section className="screen">
      <button className="back-link" onClick={() => onNavigate('map')}>← Retour à l’accueil</button>
      <div className="screen-intro">
        <p className="eyebrow">Île des Routines</p>
        <h1>Mets les étapes dans l'ordre</h1>
        <p>{builtIn ? 'Touche les images dans le bon ordre. Tu peux réessayer autant que tu veux.' : 'Touche les images dans le bon ordre.'}</p>
      </div>

      <div className="routine-tabs" role="tablist" aria-label="Choisir une routine">
        {allTabs.map((item) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={item.id === routineId}
            className={item.id === routineId ? 'tab tab--active' : 'tab'}
            onClick={() => setRoutineId(item.id)}
          >
            {item.icon} {item.label}
          </button>
        ))}
      </div>

      <div className="panel routine-panel">
        <div className="routine-progress" aria-label={`${placed.length} étapes sur ${stepsForPlay.length}`}>
          {stepsForPlay.map((step) => (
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
          {visible.map((step) => {
            const customStep = customSteps.find((c) => c.id === step.id)
            const photoUrl = customStep?.photoId ? customPhotoUrls[step.id] : undefined
            const builtInStep = builtIn?.steps.find((b) => b.id === step.id)
            return (
              <button key={step.id} className="step-card" onClick={() => void choose(step.id)} disabled={busy}>
                {photoUrl ? <img src={photoUrl} alt="" width="72" height="72" className="step-picto" /> : null}
                {!photoUrl && builtInStep?.pictogram ? <Pictogram src={builtInStep.pictogram} alt={step.label} className="step-picto" /> : null}
                {!photoUrl && builtInStep?.image ? <img src={builtInStep.image} alt="" width="72" height="72" /> : null}
                {!photoUrl && !builtInStep ? <span className="step-fallback-icon" aria-hidden>⭐</span> : null}
                <span>{step.label}</span>
              </button>
            )
          })}
        </div>

        <div className="routine-footer">
          <button className="ghost-button" onClick={() => setHint(!hint)} disabled={!nextStep}>
            💡 {hint ? 'Masquer l’indice' : 'Un petit indice ?'}
          </button>
          {hint && nextStep && <span className="hint-text">{builtIn ? 'Lumi pense que c’est : ' : 'Essaie : '}<strong>{nextStep.label}</strong></span>}
        </div>
      </div>
    </section>
  )
}
