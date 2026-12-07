import { useEffect, useRef, useState } from 'react'
import type { GameState, Screen } from '../types'
import { useNarration } from '../hooks/useNarration'
import { playChime } from '../lib/sound'

interface Props {
  state: GameState
  onNavigate: (screen: Screen) => void
  fromScreen: Screen
  childClipIds: string[]
}

export function RefugeScreen({ state, onNavigate, fromScreen, childClipIds }: Props) {
  const backRef = useRef<HTMLButtonElement>(null)
  const narration = useNarration(state.settings.narration, state.settings.useParentVoice, childClipIds)
  const playCueRef = useRef(narration.playCue)
  playCueRef.current = narration.playCue
  const reduceMotion = state.settings.reducedMotion || state.settings.sensoryProfile === 'gentle'
  const cycleSeconds = state.settings.slowBreathing ? 11 : 8
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    backRef.current?.focus()
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onNavigate(fromScreen === 'refuge' ? 'map' : fromScreen)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [fromScreen, onNavigate])

  useEffect(() => {
    playCueRef.current('refuge')
  }, [])

  useEffect(() => () => { narration.stop() }, [narration.stop])

  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => setElapsed((value) => value + 0.1), 100)
    return () => window.clearInterval(timer)
  }, [paused])

  const inCycle = elapsed % cycleSeconds
  const phase = inCycle < cycleSeconds / 2 ? 'Inspire' : 'Souffle'
  const lastPhaseRef = useRef('')

  useEffect(() => {
    if (paused) return
    if (lastPhaseRef.current === phase) return
    lastPhaseRef.current = phase
    playChime('calm', state.settings.sound)
  }, [phase, paused, state.settings.sound])

  function handleExit() {
    narration.stop()
    onNavigate(fromScreen === 'refuge' ? 'map' : fromScreen)
  }

  return (
    <section className={`refuge-screen ${reduceMotion ? 'refuge-screen--reduce' : ''}`} aria-label="Mode calme" role="dialog" aria-modal="true">
      <span className="sr-only" aria-live="polite">Mode calme</span>
      <div className="refuge-content">
        <p className="eyebrow">Refuge</p>
        <h1>Un petit coin calme</h1>
        <p>Reste ici le temps qu'il te faut. Respire doucement avec la lumière.</p>
      </div>
      <div className="refuge-bg" aria-hidden>
        <div
          className={`refuge-shape ${reduceMotion ? 'refuge-shape--reduce' : ''}`}
          style={reduceMotion ? undefined : { animationDuration: `${cycleSeconds}s` }}
        />
      </div>
      <p className="refuge-phase" aria-live="polite">{paused ? 'En pause' : phase}</p>
      <div className="refuge-controls">
        <button className="ghost-button" type="button" onClick={() => setPaused((value) => !value)}>
          {paused ? 'Reprendre' : 'Pause'}
        </button>
      </div>
      <button ref={backRef} className="refuge-exit" type="button" onClick={handleExit}>
        Revenir
      </button>
    </section>
  )
}
