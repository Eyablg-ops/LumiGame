import { emotions } from '../../data/catalog'
import type { EmotionKey } from '../../types'

interface ArtProps {
  mood: EmotionKey
}

export function EmotionFaceArt({ mood }: ArtProps) {
  const emotion = emotions[mood]
  const eyes = (() => {
    if (mood === 'fatigue') {
      return (
        <>
          <path d="M27 46q9 8 18 0" stroke="#3c4048" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M55 46q9 8 18 0" stroke="#3c4048" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      )
    }
    if (mood === 'tristesse') {
      return (
        <>
          <path d="M28 44q8-6 16 0" stroke="#3c4048" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M56 44q8-6 16 0" stroke="#3c4048" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M32 52q7 10 14 0" stroke="#3c4048" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M68 52q7 10 14 0" stroke="#3c4048" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M30 56q-5 10 0 13 5-3 0-13" fill="#8ec3e8" />
        </>
      )
    }
    if (mood === 'surprise' || mood === 'peur') {
      return (
        <>
          <circle cx="36" cy="46" r="10" fill="#fffdf6" stroke="#3c4048" strokeWidth="3" />
          <circle cx="64" cy="46" r="10" fill="#fffdf6" stroke="#3c4048" strokeWidth="3" />
          <circle cx="36" cy="47" r="4" fill="#3c4048" />
          <circle cx="64" cy="47" r="4" fill="#3c4048" />
        </>
      )
    }
    return (
      <>
        <circle cx="36" cy="46" r="5" fill="#3c4048" />
        <circle cx="64" cy="46" r="5" fill="#3c4048" />
        <circle cx="34" cy="44" r="2" fill="#fff" />
        <circle cx="62" cy="44" r="2" fill="#fff" />
      </>
    )
  })()

  const mouth = (() => {
    if (mood === 'joie') return <path d="M34 64q16 18 32 0" stroke="#3c4048" strokeWidth="4" fill="none" strokeLinecap="round" />
    if (mood === 'calme') return <path d="M38 66q12 9 24 0" stroke="#3c4048" strokeWidth="4" fill="none" strokeLinecap="round" />
    if (mood === 'tristesse' || mood === 'colere') return <path d="M38 72q12-12 24 0" stroke="#3c4048" strokeWidth="4" fill="none" strokeLinecap="round" />
    if (mood === 'fatigue') return <path d="M43 68h14" stroke="#3c4048" strokeWidth="4" strokeLinecap="round" />
    if (mood === 'surprise' || mood === 'peur') return <ellipse cx="50" cy="70" rx="7" ry="9" fill="#3c4048" />
    return <path d="M40 68q10 6 20 0" stroke="#3c4048" strokeWidth="4" fill="none" strokeLinecap="round" />
  })()

  return (
    <>
      <circle cx="50" cy="50" r="46" fill={emotion.color} stroke="#3c4048" strokeWidth="2.5" />
      <circle cx="21" cy="62" r="7" fill="#ef9d9d" opacity="0.4" />
      <circle cx="79" cy="62" r="7" fill="#ef9d9d" opacity="0.4" />
      {mood === 'colere' && (
        <>
          <path d="M25 34l20 8" stroke="#3c4048" strokeWidth="4" strokeLinecap="round" />
          <path d="M75 34l-20 8" stroke="#3c4048" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {mood === 'peur' && <path d="M80 42q6 10 0 14-6-4 0-14" fill="#a8c8e8" />}
      {eyes}
      {mouth}
    </>
  )
}

interface Props {
  mood: EmotionKey
  size?: number
  className?: string
}

export function EmotionFace({ mood, size = 72, className = '' }: Props) {
  return (
    <svg
      className={`emotion-face-art ${className}`}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={emotions[mood].label}
    >
      <EmotionFaceArt mood={mood} />
    </svg>
  )
}
