import { afterEach, describe, expect, it, vi } from 'vitest'
import { speakEnglish } from './speech'

class MockUtterance {
  text: string
  lang = ''
  voice: SpeechSynthesisVoice | null = null

  constructor(text: string) {
    this.text = text
  }
}

function installSpeechMocks(voices: SpeechSynthesisVoice[]) {
  const speak = vi.fn()
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => voices, speak },
  })
  vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance)
  return speak
}

function voice(name: string, lang: string) {
  return { name, lang } as SpeechSynthesisVoice
}

afterEach(() => {
  vi.unstubAllGlobals()
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: undefined })
})

describe('speakEnglish', () => {
  it('prefers an exact locale voice and speaks only on request', () => {
    const usVoice = voice('US voice', 'en-US')
    const speak = installSpeechMocks([voice('UK voice', 'en-GB'), usVoice])

    const result = speakEnglish('take part', 'en-US')

    expect(result.status).toBe('spoken')
    expect(speak).toHaveBeenCalledTimes(1)
    const utterance = speak.mock.calls[0][0] as MockUtterance
    expect(utterance.text).toBe('take part')
    expect(utterance.lang).toBe('en-US')
    expect(utterance.voice).toBe(usVoice)
  })

  it('falls back to the closest voice with the same language', () => {
    const englishVoice = voice('Australian voice', 'en-AU')
    const speak = installSpeechMocks([englishVoice, voice('French voice', 'fr-FR')])

    const result = speakEnglish('run', 'en-GB')

    expect(result.status).toBe('spoken')
    const utterance = speak.mock.calls[0][0] as MockUtterance
    expect(utterance.voice).toBe(englishVoice)
  })

  it('returns unavailable when speech synthesis is not supported', () => {
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: undefined })
    vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance)

    expect(speakEnglish('run', 'en-US')).toEqual({ status: 'unavailable' })
  })
})
