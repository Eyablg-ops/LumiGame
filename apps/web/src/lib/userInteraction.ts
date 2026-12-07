let hasUserInteracted = false

function markInteracted() {
  hasUserInteracted = true
  if (typeof window !== 'undefined') {
    window.removeEventListener('pointerdown', markInteracted)
    window.removeEventListener('keydown', markInteracted)
    window.removeEventListener('touchstart', markInteracted)
  }
}

export function initUserInteractionTracking(): void {
  if (typeof window === 'undefined') return
  window.addEventListener('pointerdown', markInteracted, { passive: true })
  window.addEventListener('keydown', markInteracted)
  window.addEventListener('touchstart', markInteracted, { passive: true })
}

export function userHasInteracted(): boolean {
  return hasUserInteracted
}
