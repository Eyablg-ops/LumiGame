// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'

let interacted = false
vi.mock('../lib/userInteraction', () => ({
  userHasInteracted: () => interacted,
}))

let clipMap = new Map<string, Blob>()
vi.mock('../lib/voiceClips', () => ({
  getClipBlob: async (id: string) => clipMap.get(id) ?? null,
}))

const speakText = vi.fn(async () => {})
const cancelNarration = vi.fn()
const pauseNarration = vi.fn()
const resumeNarration = vi.fn()
vi.mock('../lib/narration', () => ({
  speakText: (...args: any[]) => (speakText as any)(...args),
  cancelNarration: () => cancelNarration(),
  pauseNarration: () => pauseNarration(),
  resumeNarration: () => resumeNarration(),
  narrationSupported: () => true,
}))

class FakeAudio {
  static instances: FakeAudio[] = []
  src: string
  onended: (() => void) | null = null
  onerror: (() => void) | null = null
  play = vi.fn(async () => {})
  pause = vi.fn()
  constructor(src: string) {
    this.src = src
    FakeAudio.instances.push(this)
  }
}

describe('useNarration', () => {
  const originalAudio = globalThis.Audio
  const originalCreateObjectURL = globalThis.URL.createObjectURL
  const originalRevokeObjectURL = globalThis.URL.revokeObjectURL

  beforeEach(() => {
    interacted = false
    clipMap = new Map()
    speakText.mockClear()
    cancelNarration.mockClear()
    FakeAudio.instances = []
    // @ts-expect-error test stub
    globalThis.Audio = FakeAudio
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:fake') as unknown as typeof URL.createObjectURL
    globalThis.URL.revokeObjectURL = vi.fn() as unknown as typeof URL.revokeObjectURL
  })

  afterEach(() => {
    globalThis.Audio = originalAudio
    globalThis.URL.createObjectURL = originalCreateObjectURL
    globalThis.URL.revokeObjectURL = originalRevokeObjectURL
  })

  it('ne joue rien sans clip (aucune synth?se en repli)', async () => {
    const { useNarration } = await import('../hooks/useNarration')
    interacted = true
    const { result } = renderHook(() => useNarration(true, true, []))
    await act(async () => { result.current.playCue('welcome') })
    expect(speakText).not.toHaveBeenCalled()
    expect(FakeAudio.instances.length).toBe(0)
  })

  it('ne joue rien avant la premi?re interaction', async () => {
    const { useNarration } = await import('../hooks/useNarration')
    interacted = false
    clipMap.set('welcome', new Blob(['x'], { type: 'audio/webm' }))
    const { result } = renderHook(() => useNarration(true, true, ['welcome']))
    await act(async () => { result.current.playCue('welcome') })
    expect(speakText).not.toHaveBeenCalled()
    expect(FakeAudio.instances.length).toBe(0)
  })

  it('joue le clip quand interaction + clip dispo', async () => {
    const { useNarration } = await import('../hooks/useNarration')
    interacted = true
    clipMap.set('welcome', new Blob(['x'], { type: 'audio/webm' }))
    const { result } = renderHook(() => useNarration(true, true, ['welcome']))
    await act(async () => { result.current.playCue('welcome') })
    expect(speakText).not.toHaveBeenCalled()
    expect(FakeAudio.instances.length).toBe(1)
    expect(FakeAudio.instances[0].play).toHaveBeenCalled()
  })
})
