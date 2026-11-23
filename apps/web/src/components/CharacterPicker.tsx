import { LumiAvatar } from './LumiAvatar'
import { characters } from '../data/catalog'

interface Props {
  selected: string
  onSelect: (id: string) => void
  level: number
  compact?: boolean
}

export function CharacterPicker({ selected, onSelect, level, compact = false }: Props) {
  return (
    <div className={`character-grid ${compact ? 'character-grid--compact' : ''}`} role="radiogroup" aria-label="Choisir ton personnage">
      {characters.map((character) => (
        <button
          key={character.id}
          role="radio"
          aria-checked={selected === character.id}
          className={`character-card ${selected === character.id ? 'character-card--selected' : ''}`}
          onClick={() => onSelect(character.id)}
          style={{ borderColor: selected === character.id ? character.accent : undefined }}
        >
          <span className="character-preview" style={{ background: character.secondary }}>
            <LumiAvatar level={level} characterId={character.id} size={compact ? 62 : 86} />
          </span>
          <strong>{character.name}</strong>
          <small>{character.species}</small>
          <span className="character-trait" style={{ background: character.color }}>{character.personality}</span>
          {!compact && <span className="character-tagline">« {character.tagline} »</span>}
        </button>
      ))}
    </div>
  )
}
