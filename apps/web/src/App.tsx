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
import { RoutineScreen } from './screens/RoutineScreen'
import type { ActivityKind, Badge, GameState, QuestId, Screen, Settings } from './types'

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
  const [authSession, setAuthSession] = useState<AuthSession>({ authenticated: false, username: null, hasAccount: false })
  const [authChecked, setAuthChecked] = useState(false)
  const [authError, setAuthError] = useState('')
  const [toast, setToast] = useState<ToastData | null>(null)
  const [aiMode, setAiMode] = useState('…')
  const toastTimer = useRef<number | null>(null)

  useEffect(() => saveState(state), [state])

  useEffect(() => {
    void getAiMode().then(setAiMode)
  }, [])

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
    const next = recordUsage(withBadges(addReward(registerActivity(state), xp, seeds)), { xpEarned: xp })
    const newBadgeId = next.badges.find((id) => !state.badges.includes(id))
    setState(next)
    setToast({ message, badge: newBadgeId ? badgeById(newBadgeId) : undefined })
    playChime('reward', state.settings.sound)
  }, [state])

  const handleQuestProgress = useCallback((questId: QuestId, amount = 1) => {
    const registered = registerActivity(state)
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
    } else if (completed && quest) {
      setToast({ message: 'Bravo ! Une étoile de plus pour ton parcours ✨' })
    }
    if (chestReady || (completed && quest)) playChime('reward', state.settings.sound)
  }, [state])

  const handleEmotionResult = useCallback((good: boolean) => {
    const next = withBadges({
      ...state,
      emotionAttempts: state.emotionAttempts + 1,
      emotionGood: state.emotionGood + (good ? 1 : 0),
    })
    setState(recordUsage(next, { completed: 'emotion' }))
  }, [state])

  const handleBreathCycle = useCallback(() => {
    setState((previous) => recordUsage(withBadges({ ...previous, breathCycles: previous.breathCycles + 1 }), { completed: 'calm' }))
  }, [])

  const handleSpend = useCallback((cost: number, decorationId: string) => {
    setState((previous) =>
      previous.seeds >= cost && !previous.decorations.includes(decorationId)
        ? { ...previous, seeds: previous.seeds - cost, decorations: [...previous.decorations, decorationId] }
        : previous,
    )
  }, [])

  const handleSettings = useCallback((key: keyof Settings, value: boolean) => {
    setState((previous) => ({ ...previous, settings: { ...previous.settings, [key]: value } }))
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
    clearState()
    setState(loadState())
    setScreen('map')
    setToast({ message: 'Nouvelle aventure prête !' })
  }, [])

  const leaveParentArea = useCallback(() => {
    if (!authSession.authenticated) return
    void logoutParent().catch(() => undefined)
    setAuthSession((previous) => ({ ...previous, authenticated: false, username: null }))
  }, [authSession.authenticated])

  const navigate = useCallback((next: Screen) => {
    if (next === 'map') leaveParentArea()
    const opened = activityByScreen[next]
    if (opened) setState((previous) => recordUsage(previous, { opened }))
    setScreen(next)
    window.scrollTo({ top: 0, behavior: state.settings.reducedMotion ? 'auto' : 'smooth' })
  }, [leaveParentArea, state.settings.reducedMotion])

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

  const appClass = `app ${state.settings.highContrast ? 'app--contrast' : ''} ${state.settings.reducedMotion ? 'app--reduced' : ''}`
  const protectedParentScreen = screen === 'parent' || screen === 'garden' || screen === 'profile'
  const parentArea = screen === 'parent-gate' || protectedParentScreen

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
      />

      <main className="app-main">
        {screen === 'map' && <MapScreen state={state} onNavigate={navigate} />}
        {screen === 'routine' && (
          <RoutineScreen
            state={state}
            onReward={showReward}
            onQuestProgress={handleQuestProgress}
            onNavigate={navigate}
          />
        )}
        {screen === 'emotion' && (
          <EmotionScreen
            state={state}
            onEmotionResult={handleEmotionResult}
            onQuestProgress={handleQuestProgress}
            onNavigate={navigate}
          />
        )}
        {screen === 'calm' && (
          <CalmScreen
            state={state}
            onReward={showReward}
            onBreathCycle={handleBreathCycle}
            onQuestProgress={handleQuestProgress}
            onNavigate={navigate}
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
            onName={handleName}
            onCharacter={handleCharacter}
            onReset={handleReset}
            onNavigate={navigate}
            onLogout={handleLogout}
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
