import { useCallback, useEffect, useRef, useState } from 'react'
import {
  cancelNarration,
  narrationSupported,
  pauseNarration,
  resumeNarration,
  speakText,
  type NarrationStatus,
} from '../lib/narration'
import { getClipBlob } from '../lib/voiceClips'
import { chooseNarrationSource } from '../lib/voiceLogic'
import { userHasInteracted } from '../lib/userInteraction'

export interface NarrationController {
  status: NarrationStatus
  play: (text: string) => void
  toggle: (text: string) => void
  replay: () => void
  stop: () => void
  playCue: (cueId: string) => void
}

export function useNarration(
  enabled: boolean,
  useParentVoice = false,
  availableClipIds: ReadonlySet<string> | string[] = [],
): NarrationController {
  const [status, setStatus] = useState<NarrationStatus>(() =>
    narrationSupported() ? 'idle' : 'unsupported',
  )
  const activeText = useRef<string | null>(null)
  const runId = useRef(0)
  const clipAudioRef = useRef<HTMLAudioElement | null>(null)
  const clipUrlRef = useRef<string | null>(null)

  const clipIdsSet = Array.isArray(availableClipIds) ? new Set(availableClipIds) : availableClipIds

  const stop = useCallback(() => {
    runId.current += 1
    activeText.current = null
    if (clipAudioRef.current) {
      try { clipAudioRef.current.pause() } catch {}
      clipAudioRef.current = null
    }
    if (clipUrlRef.current) {
      try { URL.revokeObjectURL(clipUrlRef.current) } catch {}
      clipUrlRef.current = null
    }
    cancelNarration()
    setStatus(narrationSupported() ? 'idle' : 'unsupported')
  }, [])

  const play = useCallback((text: string) => {
    if (!enabled) {
      setStatus('idle')
      return
    }
    if (!narrationSupported() || !text.trim()) {
      setStatus('unsupported')
      return
    }
    const id = ++runId.current
    activeText.current = text
    if (clipAudioRef.current) { try { clipAudioRef.current.pause() } catch {} clipAudioRef.current = null }
    if (clipUrlRef.current) { try { URL.revokeObjectURL(clipUrlRef.current) } catch {} clipUrlRef.current = null }
    cancelNarration()
    setStatus('speaking')
    void speakText(text, {
      onEnd: () => {
        if (runId.current === id) setStatus('idle')
      },
      onError: () => {
        if (runId.current === id) setStatus('idle')
      },
    })
  }, [enabled])

  const playCue = useCallback((cueId: string) => {
    if (!enabled) {
      setStatus('idle')
      return
    }
    if (!userHasInteracted()) {
      return
    }
    const hasClip = clipIdsSet.has(cueId)
    const source = chooseNarrationSource(enabled, useParentVoice, hasClip)
    if (source !== 'clip') {
      setStatus('idle')
      return
    }
    const id = ++runId.current
    cancelNarration()
    void (async () => {
      try {
        const blob = await getClipBlob(cueId)
        if (runId.current !== id) return
        if (!blob) {
          if (runId.current === id) setStatus('idle')
          return
        }
        const url = URL.createObjectURL(blob)
        if (runId.current !== id) { try { URL.revokeObjectURL(url) } catch {}; return }
        clipUrlRef.current = url
        const audio = new Audio(url)
        clipAudioRef.current = audio
        setStatus('speaking')
        audio.onended = () => {
          if (runId.current === id) {
            setStatus('idle')
            if (clipUrlRef.current) { try { URL.revokeObjectURL(clipUrlRef.current) } catch {} clipUrlRef.current = null }
            clipAudioRef.current = null
          }
        }
        audio.onerror = () => {
          if (runId.current === id) {
            setStatus('idle')
            if (clipUrlRef.current) { try { URL.revokeObjectURL(clipUrlRef.current) } catch {} clipUrlRef.current = null }
            clipAudioRef.current = null
          }
        }
        await audio.play()
      } catch {
        if (runId.current === id) {
          setStatus('idle')
          if (clipUrlRef.current) { try { URL.revokeObjectURL(clipUrlRef.current) } catch {} clipUrlRef.current = null }
          clipAudioRef.current = null
        }
      }
    })()
  }, [enabled, useParentVoice, clipIdsSet])

  const toggle = useCallback((text: string) => {
    if (status === 'speaking') {
      pauseNarration()
      setStatus('paused')
    } else if (status === 'paused') {
      resumeNarration()
      setStatus('speaking')
    } else {
      play(text)
    }
  }, [play, status])

  const replay = useCallback(() => {
    if (activeText.current) play(activeText.current)
  }, [play])

  useEffect(() => {
    if (!enabled) stop()
  }, [enabled, stop])

  useEffect(() => () => {
    runId.current += 1
    cancelNarration()
    if (clipAudioRef.current) { try { clipAudioRef.current.pause() } catch {} }
    if (clipUrlRef.current) { try { URL.revokeObjectURL(clipUrlRef.current) } catch {} }
  }, [])

  return { status, play, toggle, replay, stop, playCue }
}
