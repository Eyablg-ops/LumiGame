import { useCallback, useEffect, useRef, useState } from 'react'
import {
  cancelNarration,
  narrationSupported,
  pauseNarration,
  resumeNarration,
  speakText,
  type NarrationStatus,
} from '../lib/narration'

export interface NarrationController {
  status: NarrationStatus
  play: (text: string) => void
  toggle: (text: string) => void
  replay: () => void
  stop: () => void
}

export function useNarration(enabled: boolean): NarrationController {
  const [status, setStatus] = useState<NarrationStatus>(() =>
    narrationSupported() ? 'idle' : 'unsupported',
  )
  const activeText = useRef<string | null>(null)
  const runId = useRef(0)

  const stop = useCallback(() => {
    runId.current += 1
    activeText.current = null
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
  }, [])

  return { status, play, toggle, replay, stop }
}
