import { describe, expect, it } from 'vitest'
import { chooseNarrationSource, isClipDurationOk, isClipSizeOk } from './voiceLogic'

describe('voiceLogic', () => {
  it('retourne none si narration désactivée', () => {
    expect(chooseNarrationSource(false, true, true)).toBe('none')
    expect(chooseNarrationSource(false, false, false)).toBe('none')
  })

  it('retourne clip si activé + useParentVoice + clip dispo', () => {
    expect(chooseNarrationSource(true, true, true)).toBe('clip')
  })

  it('ne retourne jamais speech en repli (aucun son sans clip)', () => {
    expect(chooseNarrationSource(true, true, false)).toBe('none')
    expect(chooseNarrationSource(true, false, true)).toBe('none')
    expect(chooseNarrationSource(true, false, false)).toBe('none')
  })

  it('valide durée et taille des clips', () => {
    expect(isClipDurationOk(0)).toBe(false)
    expect(isClipDurationOk(8001)).toBe(false)
    expect(isClipDurationOk(8000)).toBe(true)
    expect(isClipSizeOk(0)).toBe(false)
    expect(isClipSizeOk(1024 * 1024 + 1)).toBe(false)
    expect(isClipSizeOk(1024 * 1024)).toBe(true)
  })
})
