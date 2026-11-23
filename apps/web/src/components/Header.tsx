import { LumiAvatar } from './LumiAvatar'
import { characterById } from '../data/catalog'
import { levelFromXp } from '../lib/progression'

interface Props {
  mode: 'child' | 'parent'
  childName: string
  characterId: string
  xp: number
  onHome: () => void
  onParent?: () => void
}

export function Header({ mode, childName, characterId, xp, onHome, onParent }: Props) {
  const character = characterById(characterId)
  const level = levelFromXp(xp)

  return (
    <header className={`app-header app-header--${mode}`}>
      {mode === 'child' ? (
        <button className="brand" onClick={onHome} aria-label="Retour à l'accueil">
          <LumiAvatar level={level} characterId={characterId} size={44} showLevel={false} />
          <span className="brand-text">
            <strong>Lumi Quest</strong>
            <small>{childName} · {character.name}</small>
          </span>
        </button>
      ) : (
        <div className="brand">
          <LumiAvatar level={level} characterId={characterId} size={44} />
          <span className="brand-text">
            <strong>Lumi Quest</strong>
            <small>Espace Parent</small>
          </span>
        </div>
      )}

      {mode === 'child' ? (
        <button className="parent-entry" onClick={onParent} aria-label="Ouvrir l'espace Parent">
          <span aria-hidden>🔒</span> Espace Parent
        </button>
      ) : (
        <button className="child-entry" onClick={onHome}>
          ← Retour à l'espace enfant
        </button>
      )}
    </header>
  )
}
