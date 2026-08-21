export type SpeechResult =
  | { status: 'spoken'; voice: SpeechSynthesisVoice | null }
  | { status: 'unavailable' }

function selectVoice(voices: SpeechSynthesisVoice[], locale: string) {
  const normalizedLocale = locale.toLowerCase()
  const language = normalizedLocale.split('-')[0]
  return voices.find((voice) => voice.lang.toLowerCase() === normalizedLocale)
    ?? voices.find((voice) => voice.lang.toLowerCase().split('-')[0] === language)
    ?? null
}

export function speakEnglish(text: string, locale: 'en-US' | 'en-GB'): SpeechResult {
  if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
    return { status: 'unavailable' }
  }

  const voice = selectVoice(window.speechSynthesis.getVoices(), locale)
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = locale
  utterance.voice = voice
  window.speechSynthesis.cancel?.()
  window.speechSynthesis.speak(utterance)

  return { status: 'spoken', voice }
}
