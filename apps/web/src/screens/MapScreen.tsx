import { useEffect, useRef, type ReactNode } from 'react'
import { LumiAvatar } from '../components/LumiAvatar'
import { MoodCheckin } from '../components/MoodCheckin'
import { characterById, dailyQuests } from '../data/catalog'
import { getDailyProgress, levelFromXp, todayKey } from '../lib/progression'
import { reactionForMood } from '../data/companionReactions'
import { useNarration } from '../hooks/useNarration'
import type { GameState, QuestId, Screen, EmotionKey } from '../types'

interface Props {
  state: GameState
  onNavigate: (screen: Screen) => void
  onMoodSelect: (mood: EmotionKey) => void
  childClipIds: string[]
}

const IconRoutine = () => (
  <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8" />
  </svg>
)
const IconStory = () => (
  <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H20v16H5.5A2.5 2.5 0 0 0 3 21z" />
    <path d="M3 5.5v13A2.5 2.5 0 0 1 5.5 16H20" />
  </svg>
)
const IconCalm = () => (
  <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M7 14c-2.2 0-4-1.8-4-4s1.8-4 4-4c.5 0 1 .1 1.5.3A5 5 0 0 1 18 8c1.7.2 3 1.7 3 3.5 0 1.9-1.6 3.5-3.5 3.5H7Z" />
    <path d="M9 18h6" />
  </svg>
)

const activities: { kind: QuestId; label: string; icon: ReactNode; tone: string }[] = [
  { kind: 'routine', label: 'Journée', icon: <IconRoutine />, tone: 'blue' },
  { kind: 'emotion', label: 'Histoire', icon: <IconStory />, tone: 'pink' },
  { kind: 'calm', label: 'Calme', icon: <IconCalm />, tone: 'lavender' },
]

export function MapScreen({ state, onNavigate, onMoodSelect, childClipIds }: Props) {
  const level = levelFromXp(state.xp)
  const character = characterById(state.characterId)
  const progress = getDailyProgress(state)
  const todayMood = state.moodCheckins?.[todayKey()] ?? null
  const narration = useNarration(state.settings.narration, state.settings.useParentVoice, childClipIds)
  const playCueRef = useRef(narration.playCue)
  playCueRef.current = narration.playCue

  useEffect(() => {
    playCueRef.current('welcome')
  }, [])

  useEffect(() => () => { narration.stop() }, [narration.stop])
  const isDone = (kind: QuestId) => {
    const quest = dailyQuests.find((item) => item.id === kind)
    return !!quest && progress[kind] >= quest.target
  }
  const doneCount = activities.filter((activity) => isDone(activity.kind)).length
  const nextIndex = activities.findIndex((activity) => !isDone(activity.kind))
  const allDone = nextIndex === -1
  const reaction = reactionForMood(todayMood as EmotionKey | null, allDone)
  const speech = reaction.speech ?? (allDone
    ? `${character.name} : « Regarde, ton jardin brille ! »`
    : doneCount > 0
      ? `${character.name} : « Tu avances doucement, j’aime ça ! »`
      : `${character.name} : « On joue ensemble ? »`)

  return (
    <section className="screen child-home">
      <div
        className={`adventure-scene ${allDone ? 'adventure-scene--complete' : ''}`}
        style={{ background: character.secondary }}
      >
        <div className="adventure-top">
          <div>
            <p className="eyebrow">Aventure du jour</p>
            <h1>Salut {state.childName} !</h1>
            <div className="speech-bubble speech-bubble--hero" aria-live="polite">{speech}</div>
          </div>
          <div className="adventure-companion">
            <span className="adventure-sparkle adventure-sparkle--one" aria-hidden>✦</span>
            <span className="adventure-sparkle adventure-sparkle--two" aria-hidden>✧</span>
            <LumiAvatar
              level={level}
              characterId={state.characterId}
              mood={reaction.avatarMood}
              size={148}
              animated={!state.settings.reducedMotion}
              showLevel={false}
            />
          </div>
        </div>

        <div className="journey" role="group" aria-label="Parcours du jour">
          <span className="journey-line" aria-hidden />
          {activities.map((activity, index) => {
            const done = isDone(activity.kind)
            const isNext = !allDone && index === nextIndex
            const hinted = !allDone && reaction.hint === activity.kind && !done
            return (
              <button
                key={activity.kind}
                className={`journey-stop journey-stop--${activity.tone} ${done ? 'is-done' : ''} ${isNext ? 'is-next' : ''} ${hinted ? 'is-hinted' : ''}`}
                onClick={() => onNavigate(activity.kind)}
                aria-label={done
                  ? `${activity.label}, terminé`
                  : isNext
                    ? `${activity.label}, prochaine activité`
                    : activity.label}
                aria-current={isNext ? 'step' : undefined}
              >
                <span className="journey-stop-art" aria-hidden>{activity.icon}</span>
                <span className="journey-stop-label">{activity.label}</span>
                {done && <span className="journey-stop-sticker" aria-hidden>⭐</span>}
                {isNext && <span className="journey-stop-hint" aria-hidden>Viens ici !</span>}
                {hinted && !isNext && <span className="journey-stop-hint journey-stop-hint--soft" aria-hidden>ici</span>}
              </button>
            )
          })}
        </div>

        <MoodCheckin selected={todayMood as EmotionKey | null} onSelect={onMoodSelect} />
      </div>

      {allDone && (
        <div className="panel garden-celebration">
          <span aria-hidden>🌼</span>
          <div>
            <h2>Bravo, ton jardin brille !</h2>
            <p>Ton ami est content d’avoir joué avec toi.</p>
          </div>
        </div>
      )}
    </section>
  )
}
