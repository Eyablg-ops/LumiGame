import { useState } from 'react'
import { CharacterPicker } from '../components/CharacterPicker'
import { LumiAvatar } from '../components/LumiAvatar'
import { characterById } from '../data/catalog'

interface Props {
  initialName: string
  initialCharacter: string
  onFinish: (name: string, characterId: string) => void
}

export function OnboardingScreen({ initialName, initialCharacter, onFinish }: Props) {
  const [step, setStep] = useState<1 | 2>(1)
  const [name, setName] = useState(initialName === 'Lina' ? '' : initialName)
  const [characterId, setCharacterId] = useState(initialCharacter)
  const character = characterById(characterId)

  return (
    <div className="onboarding">
      <div className="onboarding-card panel">
        <div className="onboarding-steps" aria-label={`Étape ${step} sur 2`}>
          <span className={step === 1 ? 'step-active' : 'step-done'}>1. Mon prénom</span>
          <span className="step-line" />
          <span className={step === 2 ? 'step-active' : ''}>2. Mon personnage</span>
        </div>

        {step === 1 ? (
          <>
            <div className="onboarding-hero">
              <LumiAvatar level={1} characterId="lumi" size={150} animated />
              <div className="speech-bubble">Bonjour ! Avant de partir, dis-moi comment tu t'appelles.</div>
            </div>
            <h1>Bienvenue dans ton aventure !</h1>
            <p className="soft-text">Ton prénom sert seulement à personnaliser les histoires. Il reste sur cet appareil.</p>
            <label className="field-label" htmlFor="onboarding-name">Je m'appelle…</label>
            <input
              id="onboarding-name"
              className="big-input"
              value={name}
              maxLength={20}
              placeholder="Écris ton prénom"
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && name.trim()) setStep(2)
              }}
            />
            <button className="primary-button primary-button--big" disabled={!name.trim()} onClick={() => setStep(2)}>
              Continuer →
            </button>
          </>
        ) : (
          <>
            <div className="onboarding-hero">
              <LumiAvatar level={1} characterId={characterId} size={140} animated />
              <div className="speech-bubble">« {character.tagline} »</div>
            </div>
            <h1>Choisis qui t'accompagne</h1>
            <p className="soft-text">Tu pourras changer de personnage quand tu veux depuis ton profil.</p>
            <CharacterPicker selected={characterId} onSelect={setCharacterId} level={1} />
            <div className="onboarding-actions">
              <button className="ghost-button" onClick={() => setStep(1)}>← Retour</button>
              <button className="primary-button primary-button--big" onClick={() => onFinish(name.trim() || 'Lina', characterId)}>
                C'est parti, {name.trim() || 'Lina'} ! 🚀
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
