import { useState } from 'react'
import { CharacterPicker } from '../components/CharacterPicker'
import { LumiAvatar } from '../components/LumiAvatar'
import { characterById, stageNames } from '../data/catalog'
import { badgeById, levelFromXp, progressInLevel, XP_PER_LEVEL } from '../lib/progression'
import type { GameState, Screen } from '../types'

interface Props {
  state: GameState
  onName: (name: string) => void
  onCharacter: (id: string) => void
  onNavigate: (screen: Screen) => void
}

export function ProfileScreen({ state, onName, onCharacter, onNavigate }: Props) {
  const [name, setName] = useState(state.childName)
  const level = levelFromXp(state.xp)
  const character = characterById(state.characterId)
  const stage = Math.min(4, Math.floor((level - 1) / 2))
  const routineTotal = Object.values(state.completedRoutines).reduce((a, b) => a + b, 0)

  return (
    <section className="screen">
      <button className="back-link" onClick={() => onNavigate('parent')}>← Retour à l’espace Parent</button>
      <div className="screen-intro">
        <p className="eyebrow">Mon profil de joueur</p>
        <h1>Voici ton équipe, {state.childName} !</h1>
        <p>Ton personnage et toi, vous avancez ensemble dans l'aventure.</p>
      </div>

      <div className="profile-hero panel" style={{ background: character.secondary }}>
        <div className="profile-badge">
          <LumiAvatar level={level} characterId={state.characterId} size={190} animated={!state.settings.reducedMotion} showStage />
        </div>
        <div className="profile-info">
          <span className="eyebrow">Carte d'explorateur</span>
          <h2>{state.childName}</h2>
          <p className="profile-identity">
            <span aria-hidden>{character.emoji}</span> avec <strong>{character.name}</strong>, {character.species.toLowerCase()} {character.personality.toLowerCase()}.
          </p>
          <div className="profile-level">
            <span className="level-medal">NIVEAU {level}</span>
            <span>{stageNames[stage]} · {progressInLevel(state.xp)} / {XP_PER_LEVEL} XP</span>
          </div>
          <div className="xp-bar xp-bar--wide"><div className="xp-bar-fill" style={{ width: `${(progressInLevel(state.xp) / XP_PER_LEVEL) * 100}%` }} /></div>
          <div className="profile-mini-stats">
            <span>📋 {routineTotal} routines</span>
            <span>🎭 {state.emotionGood} émotions</span>
            <span>🫧 {state.breathCycles} respirations</span>
            <span>🔥 {state.streak} jours</span>
          </div>
          <button className="ghost-button" onClick={() => onNavigate('garden')}>Voir mon jardin →</button>
        </div>
      </div>

      <div className="panel">
        <p className="eyebrow">Changer de personnage</p>
        <h2>Tu peux choisir un autre compagnon</h2>
        <CharacterPicker selected={state.characterId} onSelect={onCharacter} level={level} />
      </div>

      <div className="profile-bottom">
        <div className="panel">
          <p className="eyebrow">Mon prénom</p>
          <label className="field-label" htmlFor="profile-name">Comment t'appelles-tu ?</label>
          <div className="name-row">
            <input
              id="profile-name"
              value={name}
              maxLength={20}
              onChange={(event) => setName(event.target.value)}
            />
            <button className="ghost-button" onClick={() => onName(name.trim() || 'Lina')}>Enregistrer</button>
          </div>
        </div>
        <div className="panel">
          <p className="eyebrow">Mes derniers badges</p>
          <div className="profile-badges">
            {state.badges.length === 0
              ? <span className="soft-text">Tes premiers badges t'attendent dans l'aventure !</span>
              : state.badges.slice(-4).map((id) => {
                  const badge = badgeById(id)
                  return <span key={id} className="profile-badge" title={badge?.description}>{badge?.icon} {badge?.title}</span>
                })}
          </div>
        </div>
      </div>
    </section>
  )
}
