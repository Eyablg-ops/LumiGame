import { useEffect, useRef } from 'react'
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

const activities: { kind: QuestId; label: string; icon: string; tone: string }[] = [
  { kind: 'routine', label: 'Journée', icon: '🌅', tone: 'blue' },
  { kind: 'emotion', label: 'Histoire', icon: '📖', tone: 'pink' },
  { kind: 'calm', label: 'Calme', icon: '🫧', tone: 'lavender' },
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
