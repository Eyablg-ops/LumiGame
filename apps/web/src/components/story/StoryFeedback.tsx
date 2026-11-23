import type { CoachSuggestion } from '../../types'

interface Props {
  good: boolean
  coach: CoachSuggestion | null
  onReplayQuestion: () => void
  onNext: () => void
}

export function StoryFeedback({ good, coach, onReplayQuestion, onNext }: Props) {
  return (
    <div className={`story-feedback ${good ? 'story-feedback--good' : 'story-feedback--soft'}`} role="status">
      <p className="story-feedback-title">
        <span aria-hidden="true">{good ? '🌟' : '🤍'}</span>
        {good ? 'Bravo, tu as trouvé !' : 'Pas tout à fait. Regarde l’émotion en vert.'}
      </p>
      {coach && (
        <div className="story-coach">
          <strong>{coach.title}</strong>
          <p>{coach.message}</p>
        </div>
      )}
      <div className="story-feedback-actions">
        <button className="ghost-button" onClick={onReplayQuestion}>↻ Réécouter la question</button>
        <button className="primary-button" onClick={onNext}>Une autre histoire →</button>
      </div>
    </div>
  )
}
