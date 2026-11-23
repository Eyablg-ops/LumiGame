import { characterById, stageNames } from '../data/catalog'
import { stageIndex } from '../lib/progression'

interface Props {
  level: number
  characterId?: string
  mood?: 'happy' | 'calm' | 'wow'
  size?: number
  animated?: boolean
  showStage?: boolean
  showLevel?: boolean
  className?: string
}

export function LumiAvatar({
  level,
  characterId = 'lumi',
  mood = 'happy',
  size = 120,
  animated = false,
  showStage = false,
  showLevel = true,
  className = '',
}: Props) {
  const character = characterById(characterId)
  const stage = stageIndex(level)
  const { color, secondary, accent, feature } = character

  const eyes = feature === 'robot'
    ? (
        <>
          <rect x="64" y="88" width="20" height="20" rx="6" fill="#3c4048" />
          <rect x="116" y="88" width="20" height="20" rx="6" fill="#3c4048" />
          <rect x="69" y="92" width="6" height="6" rx="2" fill="#fff" />
          <rect x="121" y="92" width="6" height="6" rx="2" fill="#fff" />
        </>
      )
    : feature === 'owl'
      ? (
          <>
            <circle cx="76" cy="98" r="19" fill="#fffdf6" />
            <circle cx="124" cy="98" r="19" fill="#fffdf6" />
            <circle cx="76" cy="98" r="9" fill="#3c4048" />
            <circle cx="124" cy="98" r="9" fill="#3c4048" />
            <circle cx="73" cy="95" r="3" fill="#fff" />
            <circle cx="121" cy="95" r="3" fill="#fff" />
          </>
        )
      : (
          <>
            <circle cx="78" cy="100" r="7" fill="#3c4048" />
            <circle cx="122" cy="100" r="7" fill="#3c4048" />
            <circle cx="76" cy="98" r="2.5" fill="#fff" />
            <circle cx="120" cy="98" r="2.5" fill="#fff" />
          </>
        )

  const mouth = mood === 'wow'
    ? <circle cx="100" cy="130" r="8" fill="#3c4048" />
    : mood === 'calm'
      ? <path d="M86 126q14 12 28 0" stroke="#3c4048" strokeWidth="5" fill="none" strokeLinecap="round" />
      : <path d="M84 124q16 18 32 0" stroke="#3c4048" strokeWidth="5" fill="none" strokeLinecap="round" />

  const featureShape = (() => {
    switch (feature) {
      case 'ears':
        return (
          <>
            <path d="M58 72 L50 26 L92 55 Z" fill={color} stroke={accent} strokeWidth="3" strokeLinejoin="round" />
            <path d="M142 72 L150 26 L108 55 Z" fill={color} stroke={accent} strokeWidth="3" strokeLinejoin="round" />
            <path d="M63 64 L59 40 L78 55 Z" fill={secondary} />
            <path d="M137 64 L141 40 L122 55 Z" fill={secondary} />
          </>
        )
      case 'bunny':
        return (
          <>
            <ellipse cx="72" cy="42" rx="15" ry="42" fill={color} stroke={accent} strokeWidth="3" transform="rotate(-12 72 42)" />
            <ellipse cx="128" cy="42" rx="15" ry="42" fill={color} stroke={accent} strokeWidth="3" transform="rotate(12 128 42)" />
            <ellipse cx="72" cy="42" rx="7" ry="28" fill={secondary} transform="rotate(-12 72 42)" />
            <ellipse cx="128" cy="42" rx="7" ry="28" fill={secondary} transform="rotate(12 128 42)" />
          </>
        )
      case 'owl':
        return (
          <>
            <path d="M56 60 L46 28 L80 50 Z" fill={accent} />
            <path d="M144 60 L154 28 L120 50 Z" fill={accent} />
            <path d="M100 120 L108 134 L92 134 Z" fill="#e0a44e" />
          </>
        )
      case 'spikes':
        return (
          <>
            <path d="M62 62 L66 28 L88 54 Z" fill={accent} />
            <path d="M88 50 L100 18 L112 50 Z" fill={accent} />
            <path d="M112 54 L134 28 L138 62 Z" fill={accent} />
            <ellipse cx="100" cy="132" rx="26" ry="18" fill={secondary} />
          </>
        )
      case 'robot':
        return (
          <>
            <rect x="96" y="18" width="8" height="30" rx="4" fill={accent} />
            <circle cx="100" cy="16" r="9" fill={accent} />
            <rect x="50" y="120" width="100" height="10" rx="5" fill={accent} opacity="0.5" />
          </>
        )
      default:
        return null
    }
  })()

  return (
    <svg
      className={`lumi-avatar ${animated ? 'lumi-avatar--animated' : ''} ${className}`}
      width={size}
      height={size}
      viewBox="0 0 200 200"
      role="img"
      aria-label={showLevel
        ? `${character.name}, niveau ${level}${showStage ? ', ' + stageNames[stage] : ''}`
        : character.name}
    >
      <circle cx="100" cy="108" r="88" fill={secondary} opacity="0.35" />
      {stage >= 4 &&
        Array.from({ length: 10 }).map((_, index) => {
          const angle = (index * Math.PI) / 5
          return (
            <line
              key={index}
              x1={100 + Math.cos(angle) * 82}
              y1={108 + Math.sin(angle) * 82}
              x2={100 + Math.cos(angle) * 96}
              y2={108 + Math.sin(angle) * 96}
              stroke="#f2c14e"
              strokeWidth="6"
              strokeLinecap="round"
            />
          )
        })}
      {featureShape}
      {stage >= 1 && <path d="M100 50q-22-26-40-18 6 24 40 26" fill="#8fc48f" />}
      {stage >= 2 && <path d="M100 50q22-26 40-18-6 24-40 26" fill="#a4d4a4" />}
      <circle cx="100" cy="108" r="58" fill={color} stroke={accent} strokeWidth="3" />
      {eyes}
      {mouth}
      <circle cx="62" cy="122" r="9" fill="#ef9d9d" opacity="0.45" />
      <circle cx="138" cy="122" r="9" fill="#ef9d9d" opacity="0.45" />
      {stage >= 3 && <text x="156" y="56" fontSize="26">✨</text>}
    </svg>
  )
}
