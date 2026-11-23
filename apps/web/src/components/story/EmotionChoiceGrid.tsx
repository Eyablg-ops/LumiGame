import { emotions } from '../../data/catalog'
import type { EmotionKey } from '../../types'
import { EmotionFace } from './EmotionFace'

interface Props {
  choices: EmotionKey[]
  answer: EmotionKey
  selected: EmotionKey | null
  hint: string
  showHint: boolean
  onChoose: (key: EmotionKey) => void
}

export function EmotionChoiceGrid({ choices, answer, selected, hint, showHint, onChoose }: Props) {
  return (
    <div className="story-choices-wrap">
      {showHint && (
        <p className="story-hint">
          <span aria-hidden="true">💡</span> Indice : {hint}
        </p>
      )}
      <div className="emotion-choices">
        {choices.map((key) => {
          const emotion = emotions[key]
          const found = key === answer
          const className = [
            'emotion-choice',
            selected && found ? 'emotion-choice--good' : '',
            selected === key && !found ? 'emotion-choice--retry' : '',
          ].filter(Boolean).join(' ')
          return (
            <button
              key={key}
              className={className}
              style={{ background: emotion.color }}
              onClick={() => onChoose(key)}
              disabled={!!selected}
            >
              <span aria-hidden="true"><EmotionFace mood={key} size={66} /></span>
              <span>{emotion.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
