import { useCallback, useEffect, useRef, useState } from 'react'
import { Header } from './components/Header'
import { RewardToast } from './components/RewardToast'
import { SceneBackdrop } from './components/SceneBackdrop'
import { dailyQuests } from './data/catalog'
import { badgeById, recordUsage } from './lib/progression'
import {
  addReward,
  advanceQuest,
  claimChest,
  getDailyProgress,
  isChestReady,
  recordRoutineCompletion,
  registerActivity,
  withBadges,
} from './lib/progression'
import { playChime } from './lib/sound'
import { getAiMode } from './lib/api'
import { getAuthSession, logoutParent, type AuthSession } from './lib/auth'
import { clearState, loadState, saveState } from './lib/storage'
import { CalmScreen } from './screens/CalmScreen'
import { EmotionScreen } from './screens/EmotionScreen'
import { GardenScreen } from './screens/GardenScreen'
import { MapScreen } from './screens/MapScreen'
import { OnboardingScreen } from './screens/OnboardingScreen'
import { ParentAuthScreen } from './screens/ParentGateScreen'
import { ParentScreen } from './screens/ParentScreen'
import { ProfileScreen } from './screens/ProfileScreen'
import { RefugeScreen } from './screens/RefugeScreen'
import { RoutineScreen } from './screens/RoutineScreen'
import type { ActivityKind, Badge, GameState, QuestId, Screen, Settings, EmotionKey, SensoryProfile, CustomRoutine } from './types'
import { todayKey } from './lib/progression'
import { applySensoryProfile } from './data/sensoryProfiles'
import { deleteAllCustomRoutinePhotos, deletePhoto, putPhoto, resizeImageToJpeg } from './lib/customRoutinePhotos'
import { validateCustomRoutine, CUSTOM_ROUTINE_LIMIT } from './lib/customRoutines'
import { computePhotoIdsToDelete, upsertRoutineAtPosition } from './lib/customRoutineOps'
import { listClipIds } from './lib/voiceClips'

interface ToastData {
  message: string
  badge?: Badge
}

const activityByScreen: Partial<Record<Screen, ActivityKind>> = {
  routine: 'routine',
  emotion: 'emotion',
  calm: 'calm',
}

export default function App() {
  const [state, setState] = useState<GameState>(loadState)
  const [screen, setScreen] = useState<Screen>('map')
  const [previousScreen, setPreviousScreen] = useState<Screen>('map')
  const [authSession, setAuthSession] = useState<AuthSession>({ authenticated: false, username: null, hasAccount: false })
  const [authChecked, setAuthChecked] = useState(false)
  const [authError, setAuthError] = useState('')
  const [toast, setToast] = useState<ToastData | null>(null)
  const [aiMode, setAiMode] = useState('.')
  const [childClipIds, setChildClipIds] = useState<string[]>([])
  const toastTimer = useRef<number | null>(null)
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => saveState(state), [state])

  useEffect(() => {
    void getAiMode().then(setAiMode)
  }, [])

  useEffect(() => {
    void listClipIds().then((ids) => setChildClipIds(ids)).catch(() => setChildClipIds([]))
  }, [])

  useEffect(() => {
    const parentAreaScreens: Screen[] = ['parent', 'parent-gate', 'garden', 'profile']
    if (!parentAreaScreens.includes(screen)) {
      void listClipIds().then((ids) => setChildClipIds(ids)).catch(() => setChildClipIds([]))
    }
  }, [screen])

  useEffect(() => {
    let active = true
    getAuthSession()
      .then((session) => {
        if (active) setAuthSession(session)
      })
      .catch((cause: unknown) => {
        if (active) setAuthError(cause instanceof Error ? cause.message : 'Authentification indisponible.')
      })
      .finally(() => {
        if (active) setAuthChecked(true)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (authSession.authenticated && screen === 'parent-gate') setScreen('parent')
  }, [authSession.authenticated, screen])

  useEffect(() => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    if (!toast) return
    toastTimer.current = window.setTimeout(() => setToast(null), 3600)
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
  }, [toast])

  const showReward = useCallback((xp: number, seeds: number, message: string) => {
    const prev = stateRef.current
    const registered = registerActivity(prev)
    const next = recordUsage(withBadges(addReward(registered, xp, seeds)), { xpEarned: xp })
    const newBadgeId = next.badges.find((id) => !prev.badges.includes(id))
    setState(next)
    setToast({ message, badge: newBadgeId ? badgeById(newBadgeId) : undefined })
    playChime('reward', prev.settings.sound)
  }, [])

  const handleQuestProgress = useCallback((questId: QuestId, amount = 1) => {
    const prev = stateRef.current
    const registered = registerActivity(prev)
    const before = getDailyProgress(registered)
    const next = advanceQuest(registered, questId, amount)
    const quest = dailyQuests.find((item) => item.id === questId)
    const after = getDailyProgress(next)
    const completed = !!quest && before[questId] < quest.target && after[questId] >= quest.target
    let logged = completed ? recordUsage(next, { completed: questId, xpEarned: quest?.xp ?? 0 }) : next
    const chestReady = isChestReady(logged)
    if (chestReady) logged = recordUsage(withBadges(addReward(claimChest(logged), 40, 10)), { xpEarned: 40 })
    setState(logged)
    if (chestReady) {
      setToast({ message: 'Bravo ! Ton jardin brille aujourd’hui 🌼' })
      playChime('reward', prev.settings.sound)
    } else if (completed && quest) {
      setToast({ message: 'Bravo ! Une étoile de plus pour ton parcours ✨' })
      playChime('reward', prev.settings.sound)
    }
  }, [])

  const handleEmotionResult = useCallback((good: boolean) => {
    setState((prev) => {
      const next = withBadges({
        ...prev,
        emotionAttempts: prev.emotionAttempts + 1,
        emotionGood: prev.emotionGood + (good ? 1 : 0),
      })
      return recordUsage(next, { completed: 'emotion' })
    })
  }, [])

  const handleBreathCycle = useCallback(() => {
    setState((previous) => recordUsage(withBadges({ ...previous, breathCycles: previous.breathCycles + 1 }), { completed: 'calm' }))
  }, [])

  const handleRoutineComplete = useCallback((routineId: string) => {
    setState((prev) => recordRoutineCompletion(prev, routineId))
  }, [])

  const handleMoodSelect = useCallback((mood: EmotionKey) => {
    const key = todayKey()
    const s = stateRef.current
    setState((previous) => {
      if (previous.moodCheckins?.[key] === mood) return previous
      return { ...previous, moodCheckins: { ...(previous.moodCheckins ?? {}), [key]: mood } }
    })
    const suggestCalm = mood === 'peur' || mood === 'colere' || mood === 'fatigue'
    const suggestEmotion = mood === 'tristesse'
    const msg = suggestCalm
      ? '🌿 On peut essayer "Calme" pour se détendre.'
      : suggestEmotion
        ? '💬 Une petite "Histoire" peut aider à en parler.'
        : 'Merci pour ton humeur d’aujourd’hui 💛'
    setToast({ message: msg })
    playChime('reward', s.settings.sound)
  }, [])

  const handleSpend = useCallback((cost: number, decorationId: string) => {
    setState((previous) =>
      previous.seeds >= cost && !previous.decorations.includes(decorationId)
        ? { ...previous, seeds: previous.seeds - cost, decorations: [...previous.decorations, decorationId] }
        : previous,
    )
  }, [])

  const handleSettings = useCallback((key: keyof Settings, value: boolean) => {
    setState((previous) => {
      if (key === 'sensoryProfile') return previous
      const nextSettings = { ...previous.settings, [key]: value, sensoryProfile: 'custom' as SensoryProfile }
      return { ...previous, settings: nextSettings }
    })
  }, [])

  const handleApplyProfile = useCallback((profile: SensoryProfile) => {
    if (profile === 'custom') {
      setState((previous) => ({ ...previous, settings: { ...previous.settings, sensoryProfile: 'custom' } }))
      return
    }
    const preset = applySensoryProfile(profile)
    setState((previous) => ({
      ...previous,
      settings: {
        ...preset,
        showRefugeButton: previous.settings.showRefugeButton,
        useParentVoice: previous.settings.useParentVoice,
        sensoryProfile: profile,
      },
    }))
  }, [])

  const handleName = useCallback((name: string) => {
    setState((previous) => ({ ...previous, childName: name.slice(0, 20) || 'Lina' }))
  }, [])

  const handleCharacter = useCallback((characterId: string) => {
    setState((previous) => ({ ...previous, characterId }))
  }, [])

  const handleOnboardingFinish = useCallback((name: string, characterId: string) => {
    setState((previous) => withBadges({
      ...previous,
      childName: name.slice(0, 20) || 'Lina',
      characterId,
      onboarded: true,
    }))
    setToast({ message: `Bienvenue ${name} ! 🌟` })
  }, [])

  const handleReset = useCallback(() => {
    void deleteAllCustomRoutinePhotos().finally(() => {
      clearState()
      setState(loadState())
      setScreen('map')
      setToast({ message: 'Nouvelle aventure prête !' })
    })
  }, [])

  const handleSaveCustomRoutine = useCallback(async (routine: CustomRoutine, photoFiles?: Record<string, File>): Promise<{ ok: true } | { ok: false; message: string }> => {
    const normalized: CustomRoutine = {
      ...routine,
      name: routine.name.trim().slice(0, 24),
      icon: routine.icon || '⭐',
      steps: routine.steps.map((s, idx) => ({
        ...s,
        label: (s.label ?? '').trim().slice(0, 30),
        order: idx + 1,
      })),
    }
    const errors = validateCustomRoutine(normalized)
    if (errors.length) return { ok: false, message: errors[0].message }
    const existing = state.customRoutines.find((r) => r.id === routine.id)
    if (!existing && state.customRoutines.length >= CUSTOM_ROUTINE_LIMIT) return { ok: false, message: 'Tu as déjà assez de routines.' }
    const nextRoutine: CustomRoutine = { ...normalized, steps: normalized.steps.map((s) => ({ ...s })) }
    const createdPhotoIds: string[] = []
    try {
      if (photoFiles) {
        for (const step of nextRoutine.steps) {
          const file = photoFiles[step.id]
          if (file) {
            const blob = await resizeImageToJpeg(file)
            const newId = `${routine.id}-${step.id}-${Date.now()}`
            await putPhoto(newId, blob)
            createdPhotoIds.push(newId)
            step.photoId = newId
          }
        }
      }
      const toDelete = computePhotoIdsToDelete(existing, nextRoutine)
      for (const pid of toDelete) await deletePhoto(pid)
      setState((prev) => ({ ...prev, customRoutines: upsertRoutineAtPosition(prev.customRoutines, nextRoutine) }))
      return { ok: true }
    } catch {
      for (const pid of createdPhotoIds) await deletePhoto(pid)
      return { ok: false, message: 'Photo impossible. Essaie une autre image.' }
    }
  }, [state.customRoutines])

  const handleDeleteCustomRoutine = useCallback(async (routineId: string): Promise<{ ok: true } | { ok: false; message: string }> => {
    const routine = state.customRoutines.find((r) => r.id === routineId)
    if (!routine) return { ok: true }
    try {
      for (const s of routine.steps) {
        if (s.photoId) await deletePhoto(s.photoId)
      }
      setState((prev) => ({ ...prev, customRoutines: prev.customRoutines.filter((r) => r.id !== routineId) }))
      return { ok: true }
    } catch {
      return { ok: false, message: 'Suppression impossible.' }
    }
  }, [state.customRoutines])



  const leaveParentArea = useCallback(() => {
    if (!authSession.authenticated) return
    void logoutParent().catch(() => undefined)
    setAuthSession((previous) => ({ ...previous, authenticated: false, username: null }))
  }, [authSession.authenticated])

  const navigate = useCallback((next: Screen) => {
    if (next === 'map') leaveParentArea()
    if (next === 'refuge') setPreviousScreen(screen)
    const opened = activityByScreen[next]
    if (opened) setState((previous) => recordUsage(previous, { opened }))
    setScreen(next)
    window.scrollTo({ top: 0, behavior: state.settings.reducedMotion ? 'auto' : 'smooth' })
  }, [leaveParentArea, state.settings.reducedMotion, screen])

  const handleAuthenticated = useCallback((session: AuthSession) => {
    setAuthSession(session)
    setAuthError('')
    setScreen('parent')
    window.scrollTo({ top: 0, behavior: state.settings.reducedMotion ? 'auto' : 'smooth' })
  }, [state.settings.reducedMotion])

  const handleLogout = useCallback(() => {
    void logoutParent().catch(() => undefined)
    setAuthSession((previous) => ({ ...previous, authenticated: false, username: null }))
    setScreen('map')
  }, [])

  const appClass = `app ${state.settings.highContrast ? 'app--contrast' : ''} ${state.settings.reducedMotion ? 'app--reduced' : ''} ${state.settings.dyslexiaFont ? 'app--dyslexia' : ''}`
  const protectedParentScreen = screen === 'parent' || screen === 'garden' || screen === 'profile'
  const parentArea = screen === 'parent-gate' || protectedParentScreen
  const isRefuge = screen === 'refuge'

  if (!state.onboarded) {
    return (
      <div className={appClass}>
        <SceneBackdrop />
        <OnboardingScreen
          initialName={state.childName}
          initialCharacter={state.characterId}
          onFinish={handleOnboardingFinish}
        />
      </div>
    )
  }

  if (screen === 'parent-gate' || (protectedParentScreen && !authSession.authenticated)) {
    return (
      <div className={`${appClass} app--parent`}>
        <Header
          mode="parent"
          childName={state.childName}
          characterId={state.characterId}
          xp={state.xp}
          onHome={() => navigate('map')}
        />
        <main className="app-main">
          {!authChecked ? (
            <section className="screen gate-screen">
              <div className="panel auth-card">Vérification de la session…</div>
            </section>
          ) : (
            <ParentAuthScreen
              childName={state.childName}
              session={authSession}
              serverError={authError}
              onAuthenticated={handleAuthenticated}
              onBack={() => navigate('map')}
            />
          )}
        </main>
      </div>
    )
  }

  if (isRefuge) {
    return (
      <div className={appClass}>
        <main className="app-main app-main--refuge">
          <RefugeScreen state={state} onNavigate={(s) => navigate(s)} fromScreen={previousScreen} childClipIds={childClipIds} />
        </main>
      </div>
    )
  }

  return (
    <div className={`${appClass} ${parentArea ? 'app--parent' : ''}`}>
      {!parentArea && <SceneBackdrop />}
      <Header
        mode={parentArea ? 'parent' : 'child'}
        childName={state.childName}
        characterId={state.characterId}
        xp={state.xp}
        onHome={() => navigate('map')}
        onParent={() => navigate(authSession.authenticated ? 'parent' : 'parent-gate')}
        onRefuge={() => navigate('refuge')}
        showRefuge={!parentArea && !!state.settings.showRefugeButton}
      />

      <main className="app-main">
        {screen === 'map' && <MapScreen state={state} onNavigate={navigate} onMoodSelect={handleMoodSelect} childClipIds={childClipIds} />}
        {screen === 'routine' && (
          <RoutineScreen
            state={state}
            onReward={showReward}
            onQuestProgress={handleQuestProgress}
            onRoutineComplete={handleRoutineComplete}
            onNavigate={navigate}
            childClipIds={childClipIds}
          />
        )}
        {screen === 'emotion' && (
          <EmotionScreen
            state={state}
            onEmotionResult={handleEmotionResult}
            onQuestProgress={handleQuestProgress}
            onNavigate={navigate}
            childClipIds={childClipIds}
          />
        )}
        {screen === 'calm' && (
          <CalmScreen
            state={state}
            onReward={showReward}
            onBreathCycle={handleBreathCycle}
            onQuestProgress={handleQuestProgress}
            onNavigate={navigate}
            childClipIds={childClipIds}
          />
        )}
        {screen === 'garden' && <GardenScreen state={state} onSpend={handleSpend} onNavigate={navigate} />}
        {screen === 'profile' && (
          <ProfileScreen state={state} onName={handleName} onCharacter={handleCharacter} onNavigate={navigate} />
        )}
        {screen === 'parent' && (
          <ParentScreen
            state={state}
            aiMode={aiMode}
            username={authSession.username}
            onSettings={handleSettings}
            onApplyProfile={handleApplyProfile}
            onName={handleName}
            onCharacter={handleCharacter}
            onReset={handleReset}
            onNavigate={navigate}
            onLogout={handleLogout}
            onSaveCustomRoutine={handleSaveCustomRoutine}
            onDeleteCustomRoutine={handleDeleteCustomRoutine}
          />
        )}
      </main>

      {toast && <RewardToast message={toast.message} badgeTitle={toast.badge?.title} badgeIcon={toast.badge?.icon} />}

      {parentArea && (
        <footer className="app-footer">
          <span>Lumi Quest · espace Parent</span>
          <span>Progression locale · compte parent protégé · export possible</span>
        </footer>
      )}
    </div>
  )
}
