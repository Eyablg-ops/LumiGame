import { emotions } from '../../data/catalog'
import type { EmotionKey } from '../../types'
import { EmotionFaceArt } from './EmotionFace'

interface Props {
  name: string
  mood: EmotionKey
  pose: 'assise' | 'debout' | 'allongee' | 'surprise'
  size?: number
  skin?: string
  hair?: string
  shirt?: string
}

export function StoryActor({
  name,
  mood,
  pose,
  size = 170,
  skin = '#f2c9a0',
  hair = '#6b4b3a',
  shirt = '#a8c8e8',
}: Props) {
  const body = (() => {
    if (pose === 'allongee') {
      return (
        <>
          <ellipse cx="118" cy="124" rx="58" ry="30" fill={shirt} stroke="#3c4048" strokeWidth="2" />
          <path d="M166 118q18-10 24 2" stroke={skin} strokeWidth="12" strokeLinecap="round" fill="none" />
          <path d="M170 134q16 6 20 16" stroke={skin} strokeWidth="12" strokeLinecap="round" fill="none" />
        </>
      )
    }
    if (pose === 'assise') {
      return (
        <>
          <path d="M70 104h60l10 66H60z" fill={shirt} stroke="#3c4048" strokeWidth="2" />
          <path d="M68 170q26 12 46 0" stroke="#3c4048" strokeWidth="3" fill="none" opacity="0.3" />
          <path d="M72 168h24v20H66z" fill="#7f8fa8" />
          <path d="M106 168h24v20h-30z" fill="#7f8fa8" />
          <path d="M70 116q-18 18-8 38" stroke={skin} strokeWidth="11" strokeLinecap="round" fill="none" />
          <path d="M130 116q18 18 8 38" stroke={skin} strokeWidth="11" strokeLinecap="round" fill="none" />
        </>
      )
    }
    if (pose === 'surprise') {
      return (
        <>
          <path d="M72 104h56l8 68H64z" fill={shirt} stroke="#3c4048" strokeWidth="2" />
          <path d="M72 120q-24-18-30-40" stroke={skin} strokeWidth="11" strokeLinecap="round" fill="none" />
          <path d="M128 120q24-18 30-40" stroke={skin} strokeWidth="11" strokeLinecap="round" fill="none" />
          <path d="M80 172v20" stroke="#7f8fa8" strokeWidth="14" strokeLinecap="round" />
          <path d="M120 172v20" stroke="#7f8fa8" strokeWidth="14" strokeLinecap="round" />
        </>
      )
    }
    return (
      <>
        <path d="M74 104h52l6 66H68z" fill={shirt} stroke="#3c4048" strokeWidth="2" />
        <path d="M76 118q-16 16-10 34" stroke={skin} strokeWidth="11" strokeLinecap="round" fill="none" />
        <path d="M124 118q16 16 10 34" stroke={skin} strokeWidth="11" strokeLinecap="round" fill="none" />
        <path d="M86 170v22" stroke="#7f8fa8" strokeWidth="14" strokeLinecap="round" />
        <path d="M114 170v22" stroke="#7f8fa8" strokeWidth="14" strokeLinecap="round" />
      </>
    )
  })()

  const headPosition = pose === 'allongee' ? { x: 8, y: 78 } : { x: 50, y: 8 }

  return (
    <svg
      className="story-actor"
      width={size}
      height={size}
      viewBox="0 0 200 200"
      role="img"
      aria-label={`${name}, expression ${emotions[mood].label.toLowerCase()}`}
    >
      {body}
      <g transform={`translate(${headPosition.x} ${headPosition.y})`}>
        <ellipse cx="50" cy="40" rx="49" ry="50" fill={hair} />
        <path d="M4 34q46-38 92 0" fill={hair} />
        <EmotionFaceArt mood={mood} />
        <path d="M6 30q44-30 88 0-18-8-44-5-26-3-44 5" fill={hair} />
      </g>
    </svg>
  )
}
