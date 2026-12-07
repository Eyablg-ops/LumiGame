export type NarrationSource = 'clip' | 'speech' | 'none'

export function chooseNarrationSource(
  narrationEnabled: boolean,
  useParentVoice: boolean,
  hasClip: boolean,
): NarrationSource {
  if (!narrationEnabled) return 'none'
  if (useParentVoice && hasClip) return 'clip'
  return 'none'
}

export function isClipDurationOk(durationMs: number): boolean {
  return durationMs > 0 && durationMs <= 8000
}

export function isClipSizeOk(sizeBytes: number): boolean {
  return sizeBytes > 0 && sizeBytes <= 1024 * 1024
}
