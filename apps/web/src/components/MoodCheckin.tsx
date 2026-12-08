import type { ReactNode } from 'react'
import { emotions, moodCheckinKeys } from '../data/catalog'
import type { EmotionKey } from '../types'

interface Props {
  selected: EmotionKey | null
  onSelect: (mood: EmotionKey) => void
}

const moodIcons: Record<EmotionKey, ReactNode> = {
  joie: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="8" /><path d="M8 9h.01M16 9h.01" strokeWidth="2.4" /><path d="M8.5 14c1 .9 2.2 1.4 3.5 1.4s2.5-.5 3.5-1.4" /></svg>,
  tristesse: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="8" /><path d="M8 9h.01M16 9h.01" strokeWidth="2.4" /><path d="M9 15.5c.9-.8 1.9-1.2 3-1.2s2.1.4 3 1.2" /></svg>,
  peur: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="8" /><circle cx="9" cy="10" r="1.2" /><circle cx="15" cy="10" r="1.2" /><ellipse cx="12" cy="15.5" rx="1.8" ry="2.2" /></svg>,
  colere: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="8" /><path d="M7.5 9.5 10 10.5M16.5 9.5 14 10.5" /><path d="M9 16c.9-.7 1.9-1 3-1s2.1.3 3 1" /></svg>,
  calme: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="8" /><path d="M7.5 10c.8.6 1.7.6 2.5 0M14 10c.8.6 1.7.6 2.5 0" /><path d="M9 15c1 .7 2 .9 3 .9s2-.2 3-.9" /></svg>,
  fatigue: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="8" /><path d="M7.5 10h2M14.5 10h2" /><path d="M10 15h4" /><path d="M17 6l1.5-1.5M18.5 8.5 20 8" /></svg>,
  surprise: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="8" /><circle cx="9" cy="10" r="1" /><circle cx="15" cy="10" r="1" /><circle cx="12" cy="15.5" r="1.8" /></svg>,
}

export function MoodCheckin({ selected, onSelect }: Props) {
  return (
    <div className="mood-checkin" role="group" aria-label="Choisis ton humeur aujourd’hui">
      <p className="mood-checkin-title">Comment tu te sens ?</p>
      <div className="mood-grid">
        {moodCheckinKeys.map((key) => {
          const mood = emotions[key]
          return (
            <button
              key={key}
              className={`mood-button ${selected === key ? 'is-selected' : ''}`}
              onClick={() => onSelect(key)}
              aria-pressed={selected === key}
              aria-label={mood.label}
              title={mood.label}
              type="button"
            >
              <span className="mood-face" aria-hidden style={{ color: mood.color }}>{moodIcons[key]}</span>
              <span className="mood-label">{mood.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
