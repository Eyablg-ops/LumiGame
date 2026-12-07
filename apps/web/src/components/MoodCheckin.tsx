import { emotions, moodCheckinKeys } from '../data/catalog'
import { Pictogram } from './Pictogram'
import type { EmotionKey } from '../types'

interface Props {
  selected: EmotionKey | null
  onSelect: (mood: EmotionKey) => void
}

export function MoodCheckin({ selected, onSelect }: Props) {
  return (
    <div className="mood-checkin" role="group" aria-label="Choisis ton humeur aujourd’hui">
      <p className="eyebrow">Comment te sens-tu ?</p>
      <div className="mood-grid">
        {moodCheckinKeys.map((key) => {
          const mood = emotions[key]
          return (
            <button
              key={key}
              className={`mood-button ${selected === key ? 'is-selected' : ''}`}
              onClick={() => onSelect(key)}
              aria-pressed={selected === key}
              aria-label={mood.label}
              title={mood.label}
              type="button"
            >
              {mood.pictogram ? (
                <Pictogram
                  src={mood.pictogram}
                  alt={mood.label}
                  className="mood-picto"
                  fallback={<span className="mood-icon" aria-hidden>{mood.icon}</span>}
                />
              ) : (
                <span className="mood-icon" aria-hidden>{mood.icon}</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
