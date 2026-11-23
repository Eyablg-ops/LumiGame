import { badges, decorations, stageNames } from '../data/catalog'
import { LumiAvatar } from '../components/LumiAvatar'
import { levelFromXp, progressInLevel, stageIndex, XP_PER_LEVEL } from '../lib/progression'
import type { GameState, Screen } from '../types'

interface Props {
  state: GameState
  onSpend: (cost: number, decorationId: string) => void
  onNavigate: (screen: Screen) => void
}

export function GardenScreen({ state, onSpend, onNavigate }: Props) {
  const level = levelFromXp(state.xp)
  const stage = stageIndex(level)
  const routineTotal = Object.values(state.completedRoutines).reduce((a, b) => a + b, 0)
  const stats = [
    { label: 'Routines terminées', value: routineTotal, icon: '📋' },
    { label: 'Émotions trouvées', value: state.emotionGood, icon: '🎭' },
    { label: 'Respirations', value: state.breathCycles, icon: '🫧' },
    { label: 'Jours de suite', value: state.streak, icon: '🔥' },
  ]

  return (
    <section className="screen">
      <button className="back-link" onClick={() => onNavigate('parent')}>← Retour à l’espace Parent</button>
      <div className="screen-intro">
        <p className="eyebrow">Jardin des Progrès</p>
        <h1>Regarde comme tu as grandi !</h1>
        <p>Tes graines de calme font pousser Lumi et décorent son monde.</p>
      </div>

      <div className="garden-top">
        <div className="panel garden-avatar">
          <LumiAvatar level={level} characterId={state.characterId} size={200} animated={!state.settings.reducedMotion} showStage />
          <h2>{stageNames[stage]}</h2>
          <p>Niveau {level} · {progressInLevel(state.xp)} / {XP_PER_LEVEL} XP pour le suivant</p>
          <div className="xp-bar xp-bar--wide"><div className="xp-bar-fill" style={{ width: `${(progressInLevel(state.xp) / XP_PER_LEVEL) * 100}%` }} /></div>
          <div className="garden-decorations" aria-label="Décorations du jardin">
            {state.decorations.length === 0
              ? <span className="soft-text">Ton jardin attend ses premières décorations.</span>
              : state.decorations.map((id) => {
                  const item = decorations.find((decoration) => decoration.id === id)
                  return <span key={id} className="deco-large" title={item?.name}>{item?.icon}</span>
                })}
          </div>
        </div>

        <div className="panel stats-panel">
          <p className="eyebrow">Mon parcours</p>
          <div className="stats-grid">
            {stats.map((stat) => (
              <div className="stat-card" key={stat.label}>
                <span aria-hidden>{stat.icon}</span>
                <strong>{stat.value}</strong>
                <small>{stat.label}</small>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel shop-panel">
        <p className="eyebrow">Boutique du jardin · {state.seeds} graines</p>
        <h2>Décore le monde de Lumi</h2>
        <div className="shop-grid">
          {decorations.map((item) => {
            const owned = state.decorations.includes(item.id)
            return (
              <button
                key={item.id}
                className="shop-item"
                disabled={owned || state.seeds < item.cost}
                onClick={() => onSpend(item.cost, item.id)}
              >
                <span className="shop-icon" aria-hidden>{item.icon}</span>
                <strong>{item.name}</strong>
                <small>{owned ? 'Déjà dans ton jardin' : `${item.cost} graines`}</small>
              </button>
            )
          })}
        </div>
      </div>

      <div className="panel badges-panel">
        <p className="eyebrow">Collection de badges</p>
        <h2>Tes exploits</h2>
        <div className="badges-grid">
          {badges.map((badge) => {
            const earned = state.badges.includes(badge.id)
            return (
              <div key={badge.id} className={`badge-card ${earned ? '' : 'badge-card--locked'}`}>
                <span className="badge-icon" aria-hidden>{earned ? badge.icon : '🔒'}</span>
                <strong>{badge.title}</strong>
                <small>{badge.description}</small>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
