import { useEffect, useMemo, useRef, useState } from 'react'
import { EmotionChoiceGrid } from '../components/story/EmotionChoiceGrid'
import { NarrationControls } from '../components/story/NarrationControls'
import { StoryFeedback } from '../components/story/StoryFeedback'
import { StorySceneArt } from '../components/story/StorySceneArt'
import { questions } from '../data/catalog'
import { settingLabels, storyScriptFor } from '../data/storyCatalog'
import { useNarration } from '../hooks/useNarration'
import { getAdaptation, getCoach, getStory } from '../lib/api'
import { questionNarrationText, sceneNarrationText } from '../lib/narration'
import { levelFromXp } from '../lib/progression'
import { playChime } from '../lib/sound'
import type { Adaptation, CoachSuggestion, EmotionKey, GameState, QuestId, Screen, Story } from '../types'

interface Props {
  state: GameState
  onEmotionResult: (good: boolean) => void
  onQuestProgress: (questId: QuestId, amount?: number) => void
  onNavigate: (screen: Screen) => void
  childClipIds: string[]
}

export function EmotionScreen({ state, onEmotionResult, onQuestProgress, onNavigate, childClipIds }: Props) {
  const [index, setIndex] = useState(0)
  const [story, setStory] = useState<Story | null>(null)
  const [adaptation, setAdaptation] = useState<Adaptation | null>(null)
  const [coach, setCoach] = useState<CoachSuggestion | null>(null)
  const [answer, setAnswer] = useState<EmotionKey | null>(null)
  const [sceneIndex, setSceneIndex] = useState(0)
  const [questionVisible, setQuestionVisible] = useState(false)
  const [loading, setLoading] = useState(true)
  const autoPlayRef = useRef(false)
  const narration = useNarration(state.settings.narration, state.settings.useParentVoice, childClipIds)

  const question = questions[index % questions.length]
  const script = storyScriptFor(index)
  const level = levelFromXp(state.xp)
  const activeStory = useMemo(
    () => story ? { ...story, scenes: story.scenes ?? script.scenes } : null,
    [story, script],
  )
  const scenes = activeStory?.scenes?.length ? activeStory.scenes : script.scenes
  const scene = scenes[sceneIndex % scenes.length]
  const paragraph = activeStory?.paragraphs[sceneIndex % activeStory.paragraphs.length] ?? scene.caption
  const pageText = sceneNarrationText(scene, paragraph)
  const hint = question.situation.replace('Lina', state.childName)
  const storyQuestion = activeStory?.question ?? ''
  const promptText = /émotion|ressent|sent/i.test(storyQuestion)
    ? storyQuestion
    : 'Quelle émotion se cache dans cette histoire ?'
  const questionText = questionNarrationText(promptText, adaptation?.show_hints ? hint : undefined)

  const choices = useMemo(() => {
    const count = Math.min(adaptation?.choice_count ?? 3, question.choices.length)
    const ordered = [question.answer, ...question.choices.filter((key) => key !== question.answer)]
    return ordered.slice(0, count).sort(() => Math.random() - 0.5)
  }, [adaptation?.choice_count, question])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setAnswer(null)
    setCoach(null)
    setSceneIndex(0)
    setQuestionVisible(false)
    autoPlayRef.current = false
    narration.stop()
    const successRate = state.emotionAttempts > 0 ? state.emotionGood / state.emotionAttempts : 0.5
    Promise.all([
      getStory(state.childName, question.answer, 'reconnaître les émotions et trouver une réponse douce', level),
      getAdaptation(successRate, state.emotionAttempts, state.settings.reducedMotion, level),
    ]).then(([nextStory, nextAdaptation]) => {
      if (!cancelled) {
        setStory(nextStory)
        setAdaptation(nextAdaptation)
      }
    }).finally(() => {
      if (!cancelled) setLoading(false)
    })
    return () => { cancelled = true }
  }, [index, state.childName, narration.stop])

  useEffect(() => {
    if (loading || !autoPlayRef.current || !state.settings.narration) return
    autoPlayRef.current = false
    const timer = window.setTimeout(() => narration.play(pageText), 220)
    return () => window.clearTimeout(timer)
  }, [sceneIndex, loading, pageText, state.settings.narration, narration.play])

  function stopBeforeNavigation() {
    const wasNarrating = narration.status === 'speaking' || narration.status === 'paused'
    narration.stop()
    playChime('page', state.settings.sound)
    return wasNarrating
  }

  function nextScene() {
    const wasNarrating = stopBeforeNavigation()
    if (sceneIndex >= scenes.length - 1) {
      setQuestionVisible(true)
      return
    }
    autoPlayRef.current = wasNarrating
    setSceneIndex((current) => current + 1)
  }

  function previousScene() {
    stopBeforeNavigation()
    if (questionVisible) {
      setQuestionVisible(false)
      return
    }
    setSceneIndex((current) => Math.max(0, current - 1))
  }

  function nextStory() {
    narration.stop()
    playChime('page', state.settings.sound)
    setIndex((current) => current + 1)
  }

  function choose(key: EmotionKey) {
    if (answer) return
    narration.stop()
    setAnswer(key)
    const good = key === question.answer
    onEmotionResult(good)
    if (good) onQuestProgress('emotion', 1)
    void getCoach(question.answer, `Dans l'histoire : ${question.situation}`, state.settings.reducedMotion)
      .then(setCoach)
  }

  return (
    <section className="screen story-screen">
      <button className="back-link" onClick={() => onNavigate('map')}>← Retour à l’accueil</button>
      <div className="screen-intro">
        <p className="eyebrow">Île des Émotions</p>
        <h1>Le livre illustré de Lumi</h1>
        <p>Une image à la fois. Quand tu es prêt, devine l’émotion.</p>
      </div>

      <div className="story-book">
        <div className="story-toolbar">
          <div className="story-page-dots" role="img" aria-label="Pages de l’histoire">
            {scenes.map((_, index) => (
              <span
                key={index}
                className={`story-page-dot ${index === Math.min(sceneIndex, scenes.length - 1) ? 'is-current' : ''}`}
                aria-hidden
              />
            ))}
          </div>
        </div>

        <div className="panel story-page">
          <div className="story-header">
            <span className="avatar-mini" aria-hidden>📖</span>
            <div>
              <p className="eyebrow">Histoire de Lumi</p>
              <h2>{activeStory?.title ?? 'Une histoire arrive…'}</h2>
            </div>
          </div>

          {loading ? (
            <p className="loading-text">Lumi prépare son illustration…</p>
          ) : (
            <>
              <p className="story-page-label">{settingLabels[scene.setting]} · {scene.caption}</p>
              <StorySceneArt
                scene={scene}
                childName={state.childName}
                characterId={state.characterId}
                level={level}
                reducedMotion={state.settings.reducedMotion}
              />
              <p className="story-page-text">{paragraph}</p>
              <NarrationControls
                status={narration.status}
                enabled={state.settings.narration}
                onToggle={() => narration.toggle(pageText)}
                onReplay={narration.replay}
                onStop={narration.stop}
                label="cette page"
              />
              <div className="story-page-nav">
                <button className="ghost-button" onClick={previousScene} disabled={sceneIndex === 0 && !questionVisible}>
                  ← Page précédente
                </button>
                <button className="primary-button" onClick={nextScene}>
                  {sceneIndex >= scenes.length - 1 ? 'Poser la question →' : 'Suite →'}
                </button>
              </div>
            </>
          )}
        </div>

        {questionVisible && !loading && (
          <div className="panel story-question-panel">
            <p className="eyebrow">Question de Lumi</p>
            <h2>{promptText}</h2>
            <NarrationControls
              status={narration.status}
              enabled={state.settings.narration}
              onToggle={() => narration.toggle(questionText)}
              onReplay={narration.replay}
              onStop={narration.stop}
              label="la question"
            />
            <EmotionChoiceGrid
              choices={choices}
              answer={question.answer}
              selected={answer}
              hint={hint}
              showHint={adaptation?.show_hints ?? true}
              onChoose={choose}
            />
            {answer && (
              <StoryFeedback
                good={answer === question.answer}
                coach={coach}
                onReplayQuestion={() => narration.play(questionText)}
                onNext={nextStory}
              />
            )}
          </div>
        )}
      </div>
    </section>
  )
}
