import { useState } from 'react'
import { CharacterPicker } from '../components/CharacterPicker'
import { buildParentStats, usageLevel } from '../lib/parentStats'
import type { ActivityKind, GameState, Screen, Settings } from '../types'

interface Props {
  state: GameState
  aiMode: string
  username: string | null
  onSettings: (key: keyof Settings, value: boolean) => void
  onName: (name: string) => void
  onCharacter: (id: string) => void
  onReset: () => void
  onNavigate: (screen: Screen) => void
  onLogout: () => void
}

type Tab = 'overview' | 'activities' | 'settings'

const tabs: { id: Tab; label: string; hint: string; icon: string }[] = [
  { id: 'overview', label: 'Aperçu', hint: 'Chiffres clés', icon: '📊' },
  { id: 'activities', label: 'Activités', hint: 'Détail par jour', icon: '🧩' },
  { id: 'settings', label: 'Réglages', hint: 'Profil et données', icon: '⚙️' },
]

const activityLabels: { kind: ActivityKind; label: string; description: string; icon: string }[] = [
  { kind: 'routine', label: 'Routines terminées', description: ' suites du matin ou du soir', icon: '🧺' },
  { kind: 'emotion', label: 'Émotions explorées', description: ' questions posées dans les histoires', icon: '📖' },
  { kind: 'calm', label: 'Respirations guidées', description: ' cycles de respiration terminés', icon: '🫧' },
]

const toggles: { key: keyof Settings; label: string; description: string }[] = [
  { key: 'sound', label: 'Sons activés', description: 'Petits sons doux lors des réussites.' },
  { key: 'narration', label: 'Voix des histoires', description: 'Lecture à voix haute, toujours lancée par un bouton.' },
  { key: 'reducedMotion', label: 'Animations réduites', description: 'Bulle et transitions fixes, pour le confort sensoriel.' },
  { key: 'highContrast', label: 'Contraste renforcé', description: 'Contours plus épais et texte plus contrasté.' },
  { key: 'slowBreathing', label: 'Respiration lente', description: 'Rythme 5-2-6 au lieu de 4-2-4.' },
]

export function ParentScreen({
  state,
  aiMode,
  username,
  onSettings,
  onName,
  onCharacter,
  onReset,
  onNavigate,
  onLogout,
}: Props) {
  const [tab, setTab] = useState<Tab>('overview')
  const [name, setName] = useState(state.childName)
  const [confirmReset, setConfirmReset] = useState(false)
  const stats = buildParentStats(state)

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `lumi-progress-${state.childName.toLowerCase()}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="screen parent-screen">
      <div className="parent-intro">
        <div>
          <p className="eyebrow">Espace Parent</p>
          <h1>Suivi de {state.childName}</h1>
        </div>
        <div className="parent-account">
          <span className="parent-level">Niveau {stats.level} · {stats.badgesEarned}/{stats.badgesTotal} badges</span>
          <span className="parent-account-name">{username ?? 'Parent'}</span>
          <button className="ghost-button" onClick={onLogout}>Déconnexion</button>
        </div>
      </div>

      <div className="parent-shell">
        <aside className="parent-sidebar" aria-label="Sections de l'espace Parent">
          <p className="eyebrow">Navigation</p>
          {tabs.map((item) => (
            <button
              key={item.id}
              className={`parent-nav-item ${tab === item.id ? 'is-active' : ''}`}
              onClick={() => setTab(item.id)}
              aria-current={tab === item.id ? 'page' : undefined}
            >
              <span className="parent-nav-icon" aria-hidden>{item.icon}</span>
              <span className="parent-nav-copy">
                <strong>{item.label}</strong>
                <small>{item.hint}</small>
              </span>
            </button>
          ))}
        </aside>

        <div className="parent-content">
          {tab === 'overview' && (
            <div className="parent-stack">
              <div className="parent-metrics">
                <div className="metric-card"><span aria-hidden>📅</span><strong>{stats.activeDays}</strong><small>jours d’utilisation</small></div>
                <div className="metric-card"><span aria-hidden>▶</span><strong>{stats.sessionsWeek}</strong><small>sessions cette semaine</small></div>
                <div className="metric-card"><span aria-hidden>✓</span><strong>{stats.activitiesWeek}</strong><small>activités cette semaine</small></div>
                <div className="metric-card"><span aria-hidden>🔥</span><strong>{stats.streak}</strong><small>jours de suite</small></div>
              </div>

              <div className="parent-panel">
                <div className="parent-panel-head">
                  <div>
                    <p className="eyebrow">Assiduité</p>
                    <h2>Jours d’utilisation · 28 derniers jours</h2>
                  </div>
                  <div className="calendar-legend"><span>Moins</span><i className="calendar-day calendar-day--1" /><i className="calendar-day calendar-day--2" /><i className="calendar-day calendar-day--3" /><span>Plus</span></div>
                </div>
                <div className="parent-calendar">
                  {stats.month.map((day) => (
                    <span
                      key={day.key}
                      className={`calendar-day calendar-day--${usageLevel(day)} ${day.isToday ? 'calendar-day--today' : ''}`}
                      title={`${day.dateLabel} · ${day.sessions} session${day.sessions > 1 ? 's' : ''}`}
                      aria-label={`${day.dateLabel} : ${day.sessions} sessions`}
                    >
                      {day.key.slice(-2)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="parent-charts">
                <div className="parent-panel">
                  <p className="eyebrow">Fréquence</p>
                  <h2>Sessions par jour</h2>
                  <ParentBars
                    rows={stats.week.map((day) => ({ label: day.label, value: day.sessions, title: `${day.dateLabel} : ${day.sessions} sessions` }))}
                  />
                </div>
                <div className="parent-panel">
                  <p className="eyebrow">Progression</p>
                  <h2>XP gagnés par jour</h2>
                  <ParentBars
                    rows={stats.week.map((day) => ({ label: day.label, value: day.xpEarned, title: `${day.dateLabel} : ${day.xpEarned} XP` }))}
                  />
                  <p className="soft-text">Total cette semaine : {stats.xpWeek} XP.</p>
                </div>
              </div>
            </div>
          )}

          {tab === 'activities' && (
            <div className="parent-stack">
              <div className="parent-panel">
                <p className="eyebrow">Activités réalisées</p>
                <h2>Depuis le début de l’aventure</h2>
                <div className="parent-activity-list">
                  {activityLabels.map((activity) => (
                    <div className="parent-activity-row" key={activity.kind}>
                      <span className="parent-activity-icon" aria-hidden>{activity.icon}</span>
                      <span className="parent-activity-copy">
                        <strong>{activity.label}</strong>
                        <small>{activity.description}</small>
                      </span>
                      <span className="parent-activity-bar">
                        <span style={{ width: `${Math.min(100, (stats.totals[activity.kind] / Math.max(1, stats.totals.routine, stats.totals.emotion, stats.totals.calm)) * 100)}%` }} />
                      </span>
                      <strong className="parent-activity-value">{stats.totals[activity.kind]}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="parent-panel">
                <p className="eyebrow">Détail</p>
                <h2>Les 7 derniers jours</h2>
                <div className="parent-table" role="table" aria-label="Activités des 7 derniers jours">
                  <div className="parent-table-row parent-table-row--head" role="row">
                    <span role="columnheader">Jour</span><span role="columnheader">Sessions</span><span role="columnheader">Routines</span><span role="columnheader">Émotions</span><span role="columnheader">Respirations</span>
                  </div>
                  {stats.week.map((day) => (
                    <div className="parent-table-row" role="row" key={day.key}>
                      <span role="cell">{day.dateLabel}</span>
                      <span role="cell">{day.sessions}</span>
                      <span role="cell">{day.completed.routine}</span>
                      <span role="cell">{day.completed.emotion}</span>
                      <span role="cell">{day.completed.calm}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="parent-links">
                <button className="ghost-button" onClick={() => onNavigate('garden')}>Voir le jardin et les badges →</button>
                <button className="ghost-button" onClick={() => onNavigate('profile')}>Modifier le profil →</button>
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div className="parent-layout">
              <div className="panel">
                <p className="eyebrow">Profil</p>
                <label className="field-label" htmlFor="child-name">Prénom utilisé dans les histoires</label>
                <div className="name-row">
                  <input
                    id="child-name"
                    value={name}
                    maxLength={20}
                    onChange={(event) => setName(event.target.value)}
                    onBlur={() => onName(name.trim() || 'Lina')}
                  />
                  <button className="ghost-button" onClick={() => onName(name.trim() || 'Lina')}>Enregistrer</button>
                </div>
                <p className="soft-text">Seul le prénom est envoyé à l’API IA.</p>
                <div className="parent-companion">
                  <p className="field-label">Compagnon de {state.childName}</p>
                  <CharacterPicker selected={state.characterId} onSelect={onCharacter} level={stats.level} />
                </div>
              </div>

              <div className="panel">
                <p className="eyebrow">Accessibilité</p>
                {toggles.map((toggle) => (
                  <label className="toggle-row" key={toggle.key}>
                    <span>
                      <strong>{toggle.label}</strong>
                      <small>{toggle.description}</small>
                    </span>
                    <input
                      type="checkbox"
                      checked={state.settings[toggle.key]}
                      onChange={(event) => onSettings(toggle.key, event.target.checked)}
                    />
                  </label>
                ))}
              </div>

              <div className="panel">
                <p className="eyebrow">Transparence de l’IA</p>
                <h2>{aiMode}</h2>
                <p>Les réponses sont étiquetées dans le code selon leur origine. En cas de panne du service ou sans clé API, Lumi utilise ses modèles de phrases sûrs : le jeu ne s’arrête jamais.</p>
                <ul className="safety-list">
                  <li>Aucun diagnostic, aucun conseil médical.</li>
                  <li>Histoires courtes, en français, relues par un éducateur.</li>
                  <li>Les consignes présentes dans les données sont ignorées par le modèle.</li>
                </ul>
              </div>

              <div className="panel">
                <p className="eyebrow">Données</p>
                <p>La progression du jeu est sauvegardée dans ce navigateur. Le compte parent est vérifié par l’API .NET.</p>
                <div className="data-actions">
                  <button className="ghost-button" onClick={exportData}>⬇ Exporter la progression</button>
                  {!confirmReset ? (
                    <button className="danger-button" onClick={() => setConfirmReset(true)}>Effacer la progression</button>
                  ) : (
                    <div className="confirm-row">
                      <span>Supprimer définitivement ?</span>
                      <button className="danger-button" onClick={onReset}>Oui, effacer</button>
                      <button className="ghost-button" onClick={() => setConfirmReset(false)}>Annuler</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

interface BarsProps {
  rows: { label: string; value: number; title: string }[]
}

function ParentBars({ rows }: BarsProps) {
  const max = Math.max(1, ...rows.map((row) => row.value))
  return (
    <div className="parent-bars">
      {rows.map((row, index) => (
        <div className="parent-bar-col" key={`${row.label}-${index}`} title={row.title}>
          <div className="parent-bar-track">
            <div className="parent-bar-fill" style={{ height: `${Math.max(row.value > 0 ? 8 : 2, (row.value / max) * 100)}%` }} />
          </div>
          <span className="parent-bar-label">{row.label}</span>
        </div>
      ))}
    </div>
  )
}
