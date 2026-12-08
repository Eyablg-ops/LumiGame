import { useState, useEffect, useRef, type ReactNode } from 'react'
import { CharacterPicker } from '../components/CharacterPicker'
import { buildParentStats, usageLevel } from '../lib/parentStats'
import { emotions } from '../data/catalog'
import { sensoryProfileLabels } from '../data/sensoryProfiles'
import { CUSTOM_ROUTINE_LIMIT, CUSTOM_STEP_MAX, CUSTOM_STEP_MIN } from '../lib/customRoutines'
import { getPhotoBlob } from '../lib/customRoutinePhotos'
import { computeReportData, type ReportPeriodDays } from '../lib/reportData'
import { voiceCues } from '../data/voiceCues'
import { deleteAllClips, deleteClip, listClipIds, putClip, getClipBlob } from '../lib/voiceClips'
import { isClipDurationOk, isClipSizeOk } from '../lib/voiceLogic'
import type { ActivityKind, GameState, Screen, Settings, EmotionKey, SensoryProfile, CustomRoutine, CustomRoutineStep } from '../types'
interface Props {
  state: GameState
  aiMode: string
  username: string | null
  onSettings: (key: keyof Settings, value: boolean) => void
  onApplyProfile: (profile: SensoryProfile) => void
  onName: (name: string) => void
  onCharacter: (id: string) => void
  onReset: () => void
  onNavigate: (screen: Screen) => void
  onLogout: () => void
  onSaveCustomRoutine: (routine: CustomRoutine, photoFiles?: Record<string, File>) => Promise<{ ok: true } | { ok: false; message: string }>
  onDeleteCustomRoutine: (routineId: string) => Promise<{ ok: true } | { ok: false; message: string }>
}

type Tab = 'overview' | 'activities' | 'report' | 'settings'

const tabIcons: Record<Tab, ReactNode> = {
  overview: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 19h16M7 16V9m5 7V5m5 11v-7" strokeLinecap="round"/></svg>,
  activities: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M8 6h12M8 12h12M8 18h12" strokeLinecap="round"/><circle cx="4" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1" fill="currentColor" stroke="none"/></svg>,
  report: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5M9 13h6M9 17h4"/></svg>,
  settings: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1l2.1-1.6-1.5-2.6-2.4 1a7 7 0 0 0-1.7-1l-.3-2.6h-3l-.3 2.6c-.6.2-1.2.6-1.7 1l-2.4-1-1.5 2.6L5.1 11a7 7 0 0 0 0 2l-2.1 1.6 1.5 2.6 2.4-1c.5.4 1.1.8 1.7 1l.3 2.6h3l.3-2.6c.6-.2 1.2-.6 1.7-1l2.4 1 1.5-2.6L18.9 13c.1-.3.1-.7.1-1Z"/></svg>,
}

const tabs: { id: Tab; label: string; hint: string }[] = [
  { id: 'overview', label: 'Aperçu', hint: 'Chiffres clés' },
  { id: 'activities', label: 'Activités', hint: 'Détail par jour' },
  { id: 'report', label: 'Rapport', hint: 'Pour l’éducateur' },
  { id: 'settings', label: 'Réglages', hint: 'Profil et données' },
]

const activityIcons: Record<ActivityKind, ReactNode> = {
  routine: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>,
  emotion: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8"/><path d="M8 10h.01M16 10h.01M9 15c.8.6 1.8 1 3 1s2.2-.4 3-1" strokeWidth="1.8"/></svg>,
  calm: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3c-3 3.5-5 6.2-5 9a5 5 0 0 0 10 0c0-2.8-2-5.5-5-9Z"/></svg>,
}
const activityLabels: { kind: ActivityKind; label: string; description: string }[] = [
  { kind: 'routine', label: 'Routines terminées', description: 'Suites du matin ou du soir' },
  { kind: 'emotion', label: 'Émotions explorées', description: 'Questions posées dans les histoires' },
  { kind: 'calm', label: 'Respirations guidées', description: 'Cycles de respiration terminés' },
]

const toggleIcons: Record<string, ReactNode> = {
  sound: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 9v6h3l4 4V5L7 9H4Z"/><path d="M15 9a3 3 0 0 1 0 6M18 6a7 7 0 0 1 0 12"/></svg>,
  narration: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 1 0 6 0V6a3 3 0 0 0-3-3Z"/><path d="M7 11a5 5 0 0 0 10 0M12 16v4M9 20h6"/></svg>,
  reducedMotion: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="8"/><path d="M9 9l6 6M15 9l-6 6"/></svg>,
  highContrast: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 4v16" /><path d="M12 4a8 8 0 0 0 0 16Z" fill="currentColor" stroke="none"/></svg>,
  slowBreathing: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 12c2-4 4-4 8 0s6 4 8 0" /><path d="M4 16c2-4 4-4 8 0s6 4 8 0" opacity=".5"/></svg>,
  dyslexiaFont: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M6 7h9a3 3 0 0 1 0 6H6z"/><path d="M6 13h10a3 3 0 0 1 0 6H6z"/><path d="M6 4v16"/></svg>,
  showRefugeButton: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M12 3 4 9v10h16V9l-8-6Z"/><path d="M9 14c1 .8 2 .8 3 .8s2 0 3-.8"/></svg>,
}
const toggles: { key: 'sound' | 'narration' | 'reducedMotion' | 'highContrast' | 'slowBreathing' | 'dyslexiaFont' | 'showRefugeButton'; label: string; description: string }[] = [
  { key: 'sound', label: 'Sons activés', description: 'Petits sons doux lors des réussites.' },
  { key: 'narration', label: 'Voix des histoires', description: 'Lecture à voix haute, toujours lancée par un bouton.' },
  { key: 'reducedMotion', label: 'Animations réduites', description: 'Bulle et transitions fixes, pour le confort sensoriel.' },
  { key: 'highContrast', label: 'Contraste renforcé', description: 'Contours plus épais et texte plus contrasté.' },
  { key: 'slowBreathing', label: 'Respiration lente', description: 'Rythme 5-2-6 au lieu de 4-2-4.' },
  { key: 'dyslexiaFont', label: 'Police dyslexie', description: 'Utilise OpenDyslexic (embarqué) pour faciliter la lecture.' },
  { key: 'showRefugeButton', label: 'Afficher le bouton Refuge à l’enfant', description: 'Bouton discret « J’ai besoin de calme » visible dans l’espace enfant (activé par défaut).' },
]

export function ParentScreen({
  state,
  aiMode,
  username,
  onSettings,
  onApplyProfile,
  onName,
  onCharacter,
  onReset,
  onNavigate,
  onLogout,
  onSaveCustomRoutine,
  onDeleteCustomRoutine,
}: Props) {
  const [tab, setTab] = useState<Tab>('overview')
  const [name, setName] = useState(state.childName)
  const [confirmReset, setConfirmReset] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportPeriod, setReportPeriod] = useState<ReportPeriodDays>(7)
  const [reportIncludeName, setReportIncludeName] = useState(false)
  const [reportNotes, setReportNotes] = useState('')
  const [voiceClips, setVoiceClips] = useState<Record<string, string>>({})
  const [recordingId, setRecordingId] = useState<string | null>(null)
  const [voiceMsg, setVoiceMsg] = useState('')
  const [confirmDeleteAllVoice, setConfirmDeleteAllVoice] = useState(false)
  const voiceUrlsRef = useRef<Record<string, string>>({})
  const stats = buildParentStats(state)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const ids = await listClipIds()
        const urls: Record<string, string> = {}
        for (const id of ids) {
          const blob = await getClipBlob(id)
          if (cancelled) break
          if (blob) urls[id] = URL.createObjectURL(blob)
        }
        if (!cancelled) {
          Object.values(voiceUrlsRef.current).forEach((u) => { try { URL.revokeObjectURL(u) } catch {} })
          voiceUrlsRef.current = urls
          setVoiceClips(urls)
        } else {
          Object.values(urls).forEach((u) => { try { URL.revokeObjectURL(u) } catch {} })
        }
      } catch {
        if (!cancelled) setVoiceMsg('')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    return () => {
      Object.values(voiceUrlsRef.current).forEach((u) => { try { URL.revokeObjectURL(u) } catch {} })
      voiceUrlsRef.current = {}
    }
  }, [])

  function exportData() {
    const payload = { ...state, _exportNote: "Photos et enregistrements non inclus (ils restent sur l'appareil)." }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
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
              <span className="parent-nav-icon" aria-hidden>{tabIcons[item.id]}</span>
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
                <div className="metric-card"><span className="metric-icon" aria-hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18" strokeLinecap="round"/></svg></span><strong>{stats.activeDays}</strong><small>Jours d’utilisation</small></div>
                <div className="metric-card"><span className="metric-icon" aria-hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 8v5l3 2"/></svg></span><strong>{stats.sessionsWeek}</strong><small>Sessions cette semaine</small></div>
                <div className="metric-card"><span className="metric-icon" aria-hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M20 7 10 17l-4-4"/></svg></span><strong>{stats.activitiesWeek}</strong><small>Activités cette semaine</small></div>
                <div className="metric-card"><span className="metric-icon" aria-hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 14l5 5 11-11"/><path d="M14 8h6v6"/></svg></span><strong>{stats.streak}</strong><small>Jours de suite</small></div>
              </div>

              <div className="parent-panel">
                <div className="parent-panel-head">
                  <div>
                    <p className="eyebrow">Humeur</p>
                    <h2>Tendance (28 jours)</h2>
                  </div>
                </div>
                <div className="mood-trend">
                  {(Object.keys(emotions) as EmotionKey[])
                    .filter((k) => k !== 'surprise')
                    .map((key) => (
                      <div className="mood-trend-row" key={key}>
                        <span className="mood-trend-label"><span aria-hidden>{emotions[key].icon}</span> {emotions[key].label}</span>
                        <span className="mood-trend-bar"><span style={{ width: `${Math.min(100, (stats.moodCounts[key] / Math.max(1, Object.values(stats.moodCounts).reduce((a,b)=>a+b,0))) * 100)}%` }} /></span>
                        <strong className="mood-trend-value">{stats.moodCounts[key]}</strong>
                      </div>
                    ))}
                </div>
                <p className="soft-text">Check-in quotidien par pictogrammes (stocké localement).</p>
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
                      <span className="parent-activity-icon" aria-hidden>{activityIcons[activity.kind]}</span>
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

          {tab === 'report' && (
            <div className="parent-stack">
              {!reportOpen ? (
                <div className="parent-panel">
                  <p className="eyebrow">Rapport éducateur</p>
                  <h2>Préparer un rapport imprimable</h2>
                  <p className="soft-text">Ce rapport est généré localement sur cet appareil. Aucune donnée n’est envoyée.</p>
                  <div className="data-actions">
                    <button className="ghost-button" type="button" onClick={() => setReportOpen(true)}>
                      Préparer le rapport
                    </button>
                  </div>
                </div>
              ) : (
                <ReportView
                  state={state}
                  period={reportPeriod}
                  onPeriodChange={setReportPeriod}
                  includeName={reportIncludeName}
                  onIncludeNameChange={setReportIncludeName}
                  notes={reportNotes}
                  onNotesChange={setReportNotes}
                  onClose={() => setReportOpen(false)}
                  onPrint={() => window.print()}
                />
              )}
            </div>
          )}

          {tab === 'settings' && (
            <div className="settings-layout">
              <div className="settings-main">
                <div className="panel">
                  <p className="eyebrow">Profil de l’enfant</p>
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
                  <p className="field-label">Profil sensoriel</p>
                  <div className="sensory-profiles" style={{ marginBottom: 14 }}>
                    {(['gentle', 'contrast', 'easyReading', 'custom'] as SensoryProfile[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        className={`ghost-button ${state.settings.sensoryProfile === p ? 'is-active' : ''}`}
                        onClick={() => onApplyProfile(p)}
                        disabled={p === 'custom'}
                      >
                        {sensoryProfileLabels[p]}
                      </button>
                    ))}
                  </div>
                  <div className="settings-group">
                  {toggles.map((toggle) => (
                    <label className="toggle-row" key={toggle.key}>
                      <span className="toggle-icon" aria-hidden>{toggleIcons[toggle.key]}</span>
                      <span className="toggle-copy">
                        <strong>{toggle.label}</strong>
                        <small>{toggle.description}</small>
                      </span>
                      <input
                        type="checkbox"
                        checked={state.settings[toggle.key as keyof Settings] as boolean}
                        onChange={(event) => onSettings(toggle.key, event.target.checked)}
                      />
                    </label>
                  ))}
                  <label className="toggle-row" key="useParentVoice">
                    <span className="toggle-icon" aria-hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 1 0 6 0V6a3 3 0 0 0-3-3Z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v3"/></svg></span>
                    <span className="toggle-copy">
                      <strong>Utiliser ma voix quand elle est enregistrée</strong>
                      <small>Si un enregistrement existe pour une phrase, il remplace la voix du téléphone.</small>
                    </span>
                    <input
                      type="checkbox"
                      checked={state.settings.useParentVoice}
                      onChange={(event) => onSettings('useParentVoice' as keyof Settings, event.target.checked)}
                    />
                  </label>
                  </div>
                </div>

                <CustomRoutinesPanel
                  routines={state.customRoutines ?? []}
                  onSave={onSaveCustomRoutine}
                  onDelete={onDeleteCustomRoutine}
                />
              </div>

              <div className="settings-side">

              <div className="panel">
                <p className="eyebrow">Ma voix</p>
                <p className="soft-text">Les enregistrements restent sur cet appareil et ne sont jamais envoyés. Enregistrez votre voix, pas celle de l’enfant.</p>
                <p className="soft-text" aria-live="polite">{voiceMsg || (recordingId ? 'Enregistrement en cours' : '')}</p>
                <div className="voice-list">
                {voiceCues.map((cue) => (
                  <div key={cue.id} className="voice-row">
                    <div className="voice-row-main">
                      <strong>{cue.parentLabel}</strong>
                      <small>{cue.suggestedPhrase}</small>
                      {voiceClips[cue.id] && <small style={{ color: '#4f8a57', fontWeight: 700 }}>Enregistrement prêt</small>}
                    </div>
                    <div className="voice-actions">
                      {recordingId === cue.id ? (
                        <button className="ghost-button" type="button" onClick={() => {
                          const mr = (window as unknown as { __lumiRec?: MediaRecorder }).__lumiRec
                          if (mr && mr.state !== 'inactive') { try { mr.stop() } catch {} }
                        }}>Arrêter</button>
                      ) : (
                        <button className="ghost-button" type="button" onClick={async () => {
                          setVoiceMsg('')
                          try {
                            if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
                              setVoiceMsg('Enregistrement non disponible sur cet appareil.')
                              return
                            }
                            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
                            let mime = ''
                            if (MediaRecorder.isTypeSupported('audio/webm')) mime = 'audio/webm'
                            else if (MediaRecorder.isTypeSupported('audio/mp4')) mime = 'audio/mp4'
                            const mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
                            ;(window as unknown as { __lumiRec?: MediaRecorder }).__lumiRec = mr
                            const chunks: BlobPart[] = []
                            const started = Date.now()
                            mr.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data) }
                            mr.onstop = async () => {
                              stream.getTracks().forEach((t) => t.stop())
                              ;(window as unknown as { __lumiRec?: MediaRecorder }).__lumiRec = undefined
                              setRecordingId(null)
                              const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' })
                              const duration = Date.now() - started
                              if (duration < 300) { setVoiceMsg('Enregistrement trop court.'); return }
                              if (!isClipDurationOk(duration)) { setVoiceMsg('Enregistrement trop long (max 8 s).'); return }
                              if (!isClipSizeOk(blob.size)) { setVoiceMsg('Enregistrement trop lourd (max 1 Mo).'); return }
                              const url = URL.createObjectURL(blob)
                              setVoiceClips((prev) => {
                                if (prev[cue.id]) { try { URL.revokeObjectURL(prev[cue.id]) } catch {} }
                                return { ...prev, [cue.id]: url }
                              })
                              voiceUrlsRef.current[cue.id] = url
                              const ok = await putClip(cue.id, blob)
                              setVoiceMsg(ok ? 'Enregistré.' : 'Enregistré (non sauvegardé sur cet appareil).')
                            }
                            setRecordingId(cue.id)
                            setVoiceMsg('Enregistrement en cours…')
                            mr.start()
                            setTimeout(() => { try { if (mr.state !== 'inactive') mr.stop() } catch {} }, 8000)
                          } catch {
                            setRecordingId(null)
                            setVoiceMsg('Micro refusé ou indisponible.')
                          }
                        }} disabled={recordingId !== null && recordingId !== cue.id}>Enregistrer</button>
                      )}
                      <button className="ghost-button" type="button" onClick={async () => {
                        const u = voiceClips[cue.id]; if (!u) return
                        try { const a = new Audio(u); await a.play() } catch { setVoiceMsg('Lecture impossible sur cet appareil.') }
                      }} disabled={!voiceClips[cue.id] || recordingId === cue.id}>Écouter</button>
                      <button className="ghost-button" type="button" onClick={() => {
                        const u = voiceClips[cue.id]; if (!u) return
                        const a = document.createElement('a')
                        a.href = u
                        a.download = `lumi-voix-${cue.id}.webm`
                        a.click()
                      }} disabled={!voiceClips[cue.id] || recordingId === cue.id}>Télécharger</button>
                      <button className="ghost-button" type="button" onClick={async () => {
                        await deleteClip(cue.id)
                        setVoiceClips((prev) => { const n = { ...prev }; if (n[cue.id]) { try { URL.revokeObjectURL(n[cue.id]) } catch {} delete n[cue.id]; } return n })
                        delete voiceUrlsRef.current[cue.id]
                        setVoiceMsg('Supprimé')
                      }} disabled={!voiceClips[cue.id] || recordingId === cue.id}>Supprimer</button>
                    </div>
                  </div>
                ))}
                </div>
                {!confirmDeleteAllVoice ? (
                  <button className="danger-button" type="button" style={{ marginTop: '0.75rem' }} onClick={() => setConfirmDeleteAllVoice(true)}>Supprimer tous les enregistrements</button>
                ) : (
                  <div className="confirm-row" style={{ marginTop: '0.75rem' }}>
                    <span>Supprimer tous les enregistrements ?</span>
                    <button className="danger-button" type="button" onClick={async () => {
                      await deleteAllClips()
                      setVoiceClips((prev) => { Object.values(prev).forEach((u) => { try { URL.revokeObjectURL(u) } catch {} }); return {} })
                      setConfirmDeleteAllVoice(false)
                      setVoiceMsg('Tous les enregistrements supprimés')
                    }}>Oui</button>
                    <button className="ghost-button" type="button" onClick={() => setConfirmDeleteAllVoice(false)}>Non</button>
                  </div>
                )}
              </div>

              <div className="panel">
                <p className="eyebrow">Transparence de l’IA</p>
                <p><strong>{aiMode}</strong></p>
                <p className="soft-text">Réponses étiquetées selon leur origine. Sans service/clé, des phrases locales sûres sont utilisées.</p>
              </div>

              <div className="panel">
                <p className="eyebrow">Données</p>
                <p>La progression du jeu est sauvegardée dans ce navigateur. Le compte parent est vérifié par l'API .NET.</p>
                <p className="soft-text">Export JSON : photos et enregistrements non inclus (ils restent sur l’appareil).</p>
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
              <div className="panel">
                <p className="eyebrow">Crédits</p>
                <ul className="safety-list">
                  <li>Pictogrammes : ARASAAC (CC BY-NC-SA). Voir <code>public/images/arasaac/README.md</code>.</li>
                  <li>Police dyslexie : OpenDyslexic (SIL Open Font License).</li>
                </ul>
              </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

const ROUTINE_ICONS = ['⭐', '🌅', '🌙', '🧺', '🪥', '🎒', '🧸']

interface CustomRoutinesPanelProps {
  routines: CustomRoutine[]
  onSave: (routine: CustomRoutine, photoFiles?: Record<string, File>) => Promise<{ ok: true } | { ok: false; message: string }>
  onDelete: (routineId: string) => Promise<{ ok: true } | { ok: false; message: string }>
}

function CustomRoutinesPanel({ routines, onSave, onDelete }: CustomRoutinesPanelProps) {
  const [editing, setEditing] = useState<CustomRoutine | null>(null)
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('⭐')
  const [steps, setSteps] = useState<CustomRoutineStep[]>([])
  const [photoFiles, setPhotoFiles] = useState<Record<string, File>>({})
  const [photoPreviews, setPhotoPreviews] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      Object.values(photoPreviews).forEach((u) => URL.revokeObjectURL(u))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function startCreate() {
    setEditing({ id: `cr-${Date.now()}`, name: '', icon: '⭐', steps: [
      { id: `s-${Date.now()}-1`, label: '', order: 1 },
      { id: `s-${Date.now()}-2`, label: '', order: 2 },
      { id: `s-${Date.now()}-3`, label: '', order: 3 },
    ]})
    setName(''); setIcon('⭐'); setSteps([
      { id: `s-${Date.now()}-1`, label: '', order: 1 },
      { id: `s-${Date.now()}-2`, label: '', order: 2 },
      { id: `s-${Date.now()}-3`, label: '', order: 3 },
    ])
    setPhotoFiles({}); setPhotoPreviews({}); setError('')
  }

  async function startEdit(r: CustomRoutine) {
    setEditing(r); setName(r.name); setIcon(r.icon); setSteps(r.steps.map((s, i) => ({ ...s, order: i + 1 })))
    setPhotoFiles({}); setError('')
    // load existing previews
    const previews: Record<string, string> = {}
    for (const s of r.steps) {
      if (s.photoId) {
        const blob = await getPhotoBlob(s.photoId)
        if (blob) previews[s.id] = URL.createObjectURL(blob)
      }
    }
    Object.values(photoPreviews).forEach((u) => URL.revokeObjectURL(u))
    setPhotoPreviews(previews)
  }

  function updateStep(id: string, label: string) {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, label: label.slice(0, 30) } : s)))
  }
  function addStep() {
    if (steps.length >= CUSTOM_STEP_MAX) return
    setSteps((prev) => [...prev, { id: `s-${Date.now()}`, label: '', order: prev.length + 1 }])
  }
  function removeStep(id: string) {
    if (steps.length <= CUSTOM_STEP_MIN) return
    setSteps((prev) => prev.filter((s) => s.id !== id).map((s, i) => ({ ...s, order: i + 1 })))
    setPhotoFiles((prev) => { const n = { ...prev }; delete n[id]; return n })
    setPhotoPreviews((prev) => {
      if (prev[id]) URL.revokeObjectURL(prev[id])
      const n = { ...prev }; delete n[id]; return n
    })
  }
  function moveStep(idx: number, dir: -1 | 1) {
    const j = idx + dir
    if (j < 0 || j >= steps.length) return
    const copy = [...steps]
    ;[copy[idx], copy[j]] = [copy[j], copy[idx]]
    setSteps(copy.map((s, i) => ({ ...s, order: i + 1 })))
  }
  function onPickPhoto(stepId: string, file: File | null) {
    if (!file) return
    if (!file.type.startsWith('image/')) { setError('Choisis une image.'); return }
    if (file.size > 10 * 1024 * 1024) { setError('Image trop lourde (max 10 Mo).'); return }
    setError('')
    setPhotoFiles((prev) => ({ ...prev, [stepId]: file }))
    setPhotoPreviews((prev) => {
      if (prev[stepId]) URL.revokeObjectURL(prev[stepId])
      return { ...prev, [stepId]: URL.createObjectURL(file) }
    })
  }
  function removePhoto(stepId: string) {
    setPhotoFiles((prev) => { const n = { ...prev }; delete n[stepId]; return n })
    setPhotoPreviews((prev) => {
      if (prev[stepId]) URL.revokeObjectURL(prev[stepId])
      const n = { ...prev }; delete n[stepId]; return n
    })
    setSteps((prev) => prev.map((s) => (s.id === stepId ? { ...s, photoId: undefined } : s)))
  }

  async function handleSave() {
    if (!editing) return
    setSaving(true); setError('')
    const routine: CustomRoutine = {
      id: editing.id,
      name: name.trim().slice(0, 24),
      icon,
      steps: steps.map((s, i) => ({ id: s.id, label: s.label.trim().slice(0, 30), order: i + 1, photoId: s.photoId })),
    }
    const res = await onSave(routine, photoFiles)
    setSaving(false)
    if (!res.ok) { setError(res.message); return }
    setEditing(null); setSteps([]); setName(''); setPhotoFiles({}); Object.values(photoPreviews).forEach((u) => URL.revokeObjectURL(u)); setPhotoPreviews({})
  }

  async function handleDelete(id: string) {
    const res = await onDelete(id)
    if (!res.ok) setError(res.message)
    setConfirmDeleteId(null)
  }

  const limitReached = routines.length >= CUSTOM_ROUTINE_LIMIT

  return (
    <div className="panel">
      <p className="eyebrow">Mes routines</p>
      <p className="soft-text">Les photos restent sur cet appareil et ne sont jamais envoyées.</p>
      {routines.length === 0 && !editing && <p className="soft-text">Aucune routine pour le moment.</p>}
      <ul className="safety-list">
        {routines.map((r) => (
          <li key={r.id}>
            {r.icon} {r.name} ({r.steps.length} étapes)
            <button className="ghost-button" type="button" onClick={() => void startEdit(r)}>Modifier</button>
            <button className="ghost-button" type="button" onClick={() => setConfirmDeleteId(r.id)}>Supprimer</button>
          </li>
        ))}
      </ul>
      {limitReached && <p className="soft-text" role="status">Limite de {CUSTOM_ROUTINE_LIMIT} routines atteinte.</p>}
      {!editing && (
        <button className="ghost-button" type="button" disabled={limitReached} onClick={startCreate}>Créer une routine</button>
      )}
      {editing && (
        <div className="custom-routine-form">
          <label className="field-label">Nom (max 24)</label>
          <input value={name} maxLength={24} onChange={(e) => setName(e.target.value)} />
          <label className="field-label">Icône</label>
          <div className="sensory-profiles">
            {ROUTINE_ICONS.map((ic) => (
              <button key={ic} type="button" className={`ghost-button ${icon === ic ? 'is-active' : ''}`} onClick={() => setIcon(ic)}>{ic}</button>
            ))}
          </div>
          <p className="field-label">Étapes ({CUSTOM_STEP_MIN} à {CUSTOM_STEP_MAX})</p>
          {steps.map((s, idx) => (
            <div key={s.id} className="custom-step-row">
              <input
                aria-label={`Nom étape ${idx + 1}`}
                value={s.label}
                maxLength={30}
                onChange={(e) => updateStep(s.id, e.target.value)}
                placeholder="Nom de l’étape"
              />
              <input
                type="file"
                accept="image/*"
                aria-label={`Photo étape ${idx + 1}`}
                onChange={(e) => onPickPhoto(s.id, e.target.files?.[0] ?? null)}
              />
              {photoPreviews[s.id] && <img src={photoPreviews[s.id]} alt={`Aperçu étape ${idx + 1}`} className="step-picto" />}
              {photoPreviews[s.id] && <button type="button" className="ghost-button" onClick={() => removePhoto(s.id)}>Retirer la photo</button>}
              <div className="step-move-btns">
                <button type="button" className="ghost-button" onClick={() => moveStep(idx, -1)} disabled={idx === 0}>↑</button>
                <button type="button" className="ghost-button" onClick={() => moveStep(idx, 1)} disabled={idx === steps.length - 1}>↓</button>
                <button type="button" className="ghost-button" onClick={() => removeStep(s.id)} disabled={steps.length <= CUSTOM_STEP_MIN}>Suppr</button>
              </div>
            </div>
          ))}
          <button type="button" className="ghost-button" onClick={addStep} disabled={steps.length >= CUSTOM_STEP_MAX}>Ajouter une étape</button>
          {error && <p className="form-error" aria-live="polite">{error}</p>}
          <div className="data-actions">
            <button type="button" className="ghost-button" onClick={() => void handleSave()} disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
            <button type="button" className="ghost-button" onClick={() => { setEditing(null); setError(''); }}>Annuler</button>
          </div>
        </div>
      )}
      {confirmDeleteId && (
        <div className="confirm-row" role="alert">
          <span>Supprimer cette routine et ses photos ?</span>
          <button className="danger-button" type="button" onClick={() => void handleDelete(confirmDeleteId)}>Oui</button>
          <button className="ghost-button" type="button" onClick={() => setConfirmDeleteId(null)}>Non</button>
        </div>
      )}
    </div>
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

interface ReportViewProps {
  state: GameState
  period: ReportPeriodDays
  onPeriodChange: (p: ReportPeriodDays) => void
  includeName: boolean
  onIncludeNameChange: (v: boolean) => void
  notes: string
  onNotesChange: (v: string) => void
  onClose: () => void
  onPrint: () => void
}

function ReportView({ state, period, onPeriodChange, includeName, onIncludeNameChange, notes, onNotesChange, onClose, onPrint }: ReportViewProps) {
  const report = computeReportData(state, period)
  const displayName = includeName ? (state.childName || "L'enfant") : "L'enfant"
  const genDate = new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  const moodLabels: Record<string, string> = {
    joie: emotions.joie.label,
    tristesse: emotions.tristesse.label,
    peur: emotions.peur.label,
    colere: emotions.colere.label,
    calme: emotions.calme.label,
    fatigue: emotions.fatigue.label,
    surprise: emotions.surprise.label,
  }
  const moodIcons: Record<string, string> = {
    joie: emotions.joie.icon,
    tristesse: emotions.tristesse.icon,
    peur: emotions.peur.icon,
    colere: emotions.colere.icon,
    calme: emotions.calme.icon,
    fatigue: emotions.fatigue.icon,
    surprise: emotions.surprise.icon,
  }

  return (
    <div className="report-view">
      <div className="report-toolbar no-print">
        <div className="report-toolbar-row">
          <label>
            Période{' '}
            <select value={period} onChange={(e) => onPeriodChange(Number(e.target.value) as ReportPeriodDays)} aria-label="Période du rapport">
              <option value={7}>7 derniers jours</option>
              <option value={28}>28 derniers jours</option>
            </select>
          </label>
          <label className="report-checkbox">
            <input type="checkbox" checked={includeName} onChange={(e) => onIncludeNameChange(e.target.checked)} />
            Inclure le prénom
          </label>
        </div>
        <div className="report-toolbar-row">
          <label className="report-notes-label" htmlFor="report-notes">Observations du parent (non enregistrées, 600 caractères max)</label>
          <textarea
            id="report-notes"
            className="report-notes"
            maxLength={600}
            value={notes}
            onChange={(e) => onNotesChange(e.target.value.slice(0, 600))}
            placeholder="Notes à partager avec l’éducateur…"
          />
          <div className="report-notes-count" aria-live="polite">{notes.length}/600</div>
        </div>
        <div className="report-toolbar-actions">
          <button className="ghost-button" type="button" onClick={onClose}>Fermer le rapport</button>
          <button className="primary-button" type="button" onClick={onPrint}>Imprimer ou enregistrer en PDF</button>
        </div>
      </div>

      <div className="report-document" aria-label="Rapport éducateur">
        <header className="report-header">
          <p className="eyebrow">Lumi Quest</p>
          <h1>Rapport d’utilisation</h1>
          <p className="report-meta">Généré le {genDate}</p>
          <p className="report-meta">Période : {period} derniers jours ({report.startKey} à {report.endKey})</p>
          <p className="report-meta">Enfant : {displayName}</p>
        </header>

        {!report.hasAnyActivity ? (
          <p className="report-empty">Pas encore d’activité sur cette période.</p>
        ) : (
          <>
            <section className="report-section">
              <h2>Activité</h2>
              <ul>
                <li>Jours d’activité (sur la période) : {report.activityDays}</li>
                <li>Routines terminées (période) : {report.routinesTotal}</li>
                <li>Histoires terminées : {report.storiesCount}</li>
                <li>Séances de respiration terminées : {report.calmSessionsCount}</li>
              </ul>
            </section>

            <section className="report-section">
              <h2>Routines terminées depuis le début</h2>
              {report.routineBreakdown.length === 0 ? (
                <p>Aucune routine terminée enregistrée.</p>
              ) : (
                <ul>
                  {report.routineBreakdown.map((r) => (
                    <li key={r.id}>{r.name} : {r.count}</li>
                  ))}
                </ul>
              )}
            </section>

            <section className="report-section">
              <h2>Humeurs (check-in, période)</h2>
              <ul>
                {report.moodCounts.filter((m) => m.count > 0).length === 0 ? (
                  <li>Aucune humeur enregistrée sur cette période.</li>
                ) : (
                  report.moodCounts.filter((m) => m.count > 0).map((m) => (
                    <li key={m.mood}>{moodIcons[m.mood] ?? ''} {moodLabels[m.mood] ?? m.label} : {m.count}</li>
                  ))
                )}
              </ul>
              <p className="report-fact">Tendance simple : {report.moodMostFrequent ? `Humeur la plus fréquente : ${report.moodMostFrequent}.` : 'Aucune humeur enregistrée sur cette période.'}</p>
            </section>
          </>
        )}

        {notes.trim().length > 0 && (
          <section className="report-section report-notes-block">
            <h2>Observations du parent</h2>
            <p className="report-notes-text">{notes.trim()}</p>
          </section>
        )}

        <footer className="report-footer">
          <p>Ce document décrit un usage de l’application. Il ne constitue ni un diagnostic ni un avis médical.</p>
          <p>Données stockées uniquement sur cet appareil.</p>
        </footer>
      </div>
    </div>
  )
}
