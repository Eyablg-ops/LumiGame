import { LumiAvatar } from '../LumiAvatar'
import { avatarMoodFor } from '../../data/storyCatalog'
import type { StoryScene } from '../../types'
import { StoryActor } from './StoryActor'

interface Props {
  scene: StoryScene
  childName: string
  characterId: string
  level: number
  reducedMotion: boolean
}

const propIcons: Record<string, string> = {
  ballon: '🎈',
  cadeau: '🎁',
  etoile: '✨',
  coeur: '💛',
  ballons: '🎈',
  mouchoir: '🧻',
  soleil: '☀️',
  chien: '🐶',
  papillon: '🦋',
  cubes: '🧱',
  nuages: '☁️',
  chat: '🐱',
}

function skyColor(scene: StoryScene): string {
  if (scene.sky === 'nuageux') return '#dfe6ee'
  if (scene.sky === 'soleil') return '#fff3d6'
  return '#eaf4fb'
}

function settingShapes(scene: StoryScene) {
  switch (scene.setting) {
    case 'maison':
      return (
        <g>
          <path d="M70 150 L400 55 L730 150 Z" fill="#e8b6a8" />
          <rect x="90" y="150" width="620" height="180" fill="#fff4e6" />
          <rect x="580" y="220" width="90" height="110" rx="4" fill="#c69b6e" />
          <circle cx="650" cy="278" r="5" fill="#f2c14e" />
          <rect x="140" y="180" width="130" height="85" rx="8" fill="#dcecf6" stroke="#fff" strokeWidth="8" />
          <path d="M205 180v85M140 222h130" stroke="#fff" strokeWidth="6" />
          <rect x="300" y="285" width="220" height="18" rx="8" fill="#c69b6e" />
          <path d="M330 303v45M490 303v45" stroke="#a87f59" strokeWidth="12" />
        </g>
      )
    case 'chambre':
      return (
        <g>
          <rect x="80" y="80" width="640" height="250" fill="#f7f0e8" />
          <rect x="110" y="120" width="140" height="110" rx="10" fill="#dcecf6" stroke="#fff" strokeWidth="8" />
          <path d="M180 120v110M110 175h140" stroke="#fff" strokeWidth="6" />
          <rect x="300" y="250" width="340" height="90" rx="18" fill="#cfe3f6" stroke="#fff" strokeWidth="6" />
          <ellipse cx="360" cy="268" rx="52" ry="22" fill="#fffdf6" />
          <path d="M470 250v90M560 250v90" stroke="#a8c8e8" strokeWidth="6" />
          <circle cx="690" cy="210" r="26" fill="#f7d26d" opacity="0.6" />
        </g>
      )
    case 'ecole':
      return (
        <g>
          <rect x="90" y="80" width="310" height="150" rx="10" fill="#e6f0e2" stroke="#8fb48f" strokeWidth="6" />
          <path d="M130 130h220M130 170h160" stroke="#8fb48f" strokeWidth="7" strokeLinecap="round" />
          <rect x="480" y="250" width="230" height="18" rx="8" fill="#c69b6e" />
          <path d="M510 268v50M680 268v50" stroke="#a87f59" strokeWidth="10" />
          <rect x="520" y="200" width="70" height="50" rx="6" fill="#f6d889" />
          <rect x="600" y="215" width="60" height="35" rx="6" fill="#a8c8e8" />
        </g>
      )
    case 'cabinet':
      return (
        <g>
          <rect x="80" y="80" width="640" height="250" fill="#f4f1ea" />
          <rect x="130" y="120" width="90" height="110" rx="8" fill="#fff" stroke="#b2d8b2" strokeWidth="6" />
          <path d="M175 145q18-22 36 0-18 24-36 0" fill="#f0c4c4" />
          <rect x="360" y="250" width="260" height="18" rx="8" fill="#c69b6e" />
          <path d="M390 268v50M590 268v50" stroke="#a87f59" strokeWidth="10" />
          <rect x="430" y="200" width="120" height="50" rx="10" fill="#fffdf6" stroke="#b2d8b2" strokeWidth="4" />
          <circle cx="690" cy="280" r="34" fill="#b2d8b2" opacity="0.7" />
        </g>
      )
    case 'jardin':
      return (
        <g>
          <path d="M0 330q200-60 400-10t400-10v110H0z" fill="#cfe6cf" />
          {[120, 220, 330, 470, 590, 700].map((x, index) => (
            <g key={x}>
              <path d={`M${x} 350v-40`} stroke="#8fb48f" strokeWidth="5" />
              <circle cx={x} cy={index % 2 === 0 ? 300 : 310} r="14" fill={index % 2 === 0 ? '#f6d889' : '#f0c4c4'} />
            </g>
          ))}
          <path d="M70 250q40-70 90-10" fill="#b2d8b2" />
          <path d="M650 255q40-70 90-10" fill="#b2d8b2" />
          <rect x="250" y="285" width="180" height="16" rx="8" fill="#c69b6e" />
          <path d="M275 301v40M405 301v40" stroke="#a87f59" strokeWidth="10" />
        </g>
      )
    default:
      return (
        <g>
          <path d="M0 330q200-60 400-10t400-10v110H0z" fill="#dcefdc" />
          <rect x="80" y="190" width="28" height="140" fill="#b98d68" />
          <circle cx="94" cy="170" r="72" fill="#b2d8b2" />
          <circle cx="140" cy="200" r="48" fill="#a4d4a4" />
          <rect x="270" y="290" width="180" height="18" rx="8" fill="#c69b6e" />
          <path d="M295 308v40M425 308v40" stroke="#a87f59" strokeWidth="10" />
        </g>
      )
  }
}

export function StorySceneArt({ scene, childName, characterId, level, reducedMotion }: Props) {
  return (
    <div className={`story-art story-art--${scene.setting} story-art--${scene.sky}`}>
      <svg className="story-art-bg" viewBox="0 0 800 420" preserveAspectRatio="none" aria-hidden="true">
        <rect width="800" height="420" fill={skyColor(scene)} />
        {scene.sky !== 'nuageux' && (
          <g className="story-art-sun">
            <circle cx="690" cy="70" r="42" fill="#f7d26d" />
            {scene.sky === 'soleil' && Array.from({ length: 8 }).map((_, index) => {
              const angle = (index * Math.PI) / 4
              return (
                <line
                  key={index}
                  x1={690 + Math.cos(angle) * 52}
                  y1={70 + Math.sin(angle) * 52}
                  x2={690 + Math.cos(angle) * 68}
                  y2={70 + Math.sin(angle) * 68}
                  stroke="#f7d26d"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              )
            })}
          </g>
        )}
        <g fill="#fffdf6" opacity={scene.sky === 'nuageux' ? 0.9 : 0.7}>
          <ellipse cx="150" cy="90" rx="62" ry="24" />
          <ellipse cx="195" cy="78" rx="42" ry="28" />
          <ellipse cx="520" cy="60" rx="48" ry="20" />
          {scene.sky === 'nuageux' && <ellipse cx="380" cy="110" rx="70" ry="26" />}
        </g>
        {settingShapes(scene)}
      </svg>

      <div className={`story-art-actor story-art-actor--${scene.pose}`}>
        <StoryActor name={childName} mood={scene.mood} pose={scene.pose} size={190} />
      </div>
      <div className={`story-art-companion story-art-companion--${scene.companion}`}>
        <LumiAvatar
          level={level}
          characterId={characterId}
          mood={avatarMoodFor(scene.mood)}
          size={132}
          animated={!reducedMotion}
        />
      </div>
      {scene.props.map((prop) => (
        <span key={prop} className={`story-prop story-prop--${prop}`} aria-hidden="true">
          {propIcons[prop] ?? '✨'}
        </span>
      ))}
    </div>
  )
}
