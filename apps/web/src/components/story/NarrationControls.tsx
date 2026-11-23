import type { NarrationStatus } from '../../lib/narration'

interface Props {
  status: NarrationStatus
  enabled: boolean
  onToggle: () => void
  onReplay: () => void
  onStop: () => void
  label: string
}

export function NarrationControls({ status, enabled, onToggle, onReplay, onStop, label }: Props) {
  const disabled = !enabled || status === 'unsupported'
  const mainLabel = status === 'speaking' ? 'Pause' : status === 'paused' ? 'Reprendre' : 'Écouter'
  const mainIcon = status === 'speaking' ? '⏸' : status === 'paused' ? '▶' : '🔊'

  return (
    <div className="narration-controls" aria-label={`Commandes audio : ${label}`}>
      <button className="narration-button narration-button--main" onClick={onToggle} disabled={disabled}>
        <span aria-hidden="true">{mainIcon}</span>
        {mainLabel}
      </button>
      <button className="narration-button" onClick={onReplay} disabled={disabled}>
        <span aria-hidden="true">↻</span>
        Réécouter
      </button>
      <button className="narration-button" onClick={onStop} disabled={disabled}>
        <span aria-hidden="true">■</span>
        Arrêter
      </button>
      {!enabled && <small className="narration-note">Voix coupée dans les réglages.</small>}
      {status === 'unsupported' && <small className="narration-note">Ce navigateur ne lit pas les histoires à voix haute.</small>}
    </div>
  )
}
