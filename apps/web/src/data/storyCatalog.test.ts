import { describe, expect, it } from 'vitest'
import { questions } from './catalog'
import { avatarMoodFor, settingLabels, storyScriptFor, storyScripts } from './storyCatalog'
import { questionNarrationText, sceneNarrationText } from '../lib/narration'

describe('catalogue des histoires illustrées', () => {
  it('propose une histoire courte pour chaque question', () => {
    expect(storyScripts).toHaveLength(questions.length)
    storyScripts.forEach((script) => {
      expect(script.scenes).toHaveLength(3)
      expect(new Set(script.scenes.map((scene) => scene.id)).size).toBe(3)
      expect(script.scenes.every((scene) => scene.caption.length > 0)).toBe(true)
      expect(script.scenes.every((scene) => scene.props.length > 0)).toBe(true)
    })
  })

  it('boucle sur les histoires et les libellés de décor', () => {
    expect(storyScriptFor(questions.length)).toBe(storyScripts[0])
    expect(settingLabels.parc).toBe('Au parc')
  })

  it('adapte l’expression du compagnon à l’émotion', () => {
    expect(avatarMoodFor('surprise')).toBe('wow')
    expect(avatarMoodFor('joie')).toBe('happy')
    expect(avatarMoodFor('tristesse')).toBe('calm')
  })

  it('construit des phrases de narration simples', () => {
    const scene = storyScripts[0].scenes[0]
    expect(sceneNarrationText(scene, 'Une phrase courte.')).toContain('Une phrase courte.')
    expect(questionNarrationText('Quelle émotion ?', 'Un cadeau.')).toContain('Indice : Un cadeau.')
    expect(questionNarrationText('Quelle émotion ?')).not.toContain('Indice')
  })
})
