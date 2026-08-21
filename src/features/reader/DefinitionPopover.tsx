import { useLayoutEffect, useRef, useState } from 'react'
import type { VocabUnit } from '../../domain/vocabPack'
import { speakEnglish } from '../speech/speech'

type DefinitionPopoverProps = {
  unit: VocabUnit
  onClose: () => void
}

function DefinitionSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="definition-section">
      <h4>{title}</h4>
      {children}
    </section>
  )
}

function DefinitionInlineText({ items }: { items: string[] }) {
  return <p className="definition-inline">{items.join('；')}</p>
}

function formatPartOfSpeech(value: string) {
  const normalized = value.trim().toLocaleLowerCase()
  const labels: Record<string, string> = {
    adjective: 'adj.',
    adj: 'adj.',
    adverb: 'adv.',
    adv: 'adv.',
    noun: 'n.',
    n: 'n.',
    verb: 'v.',
    v: 'v.',
    preposition: 'prep.',
    prep: 'prep.',
    conjunction: 'conj.',
    conj: 'conj.',
    pronoun: 'pron.',
    pron: 'pron.',
    'phrasal verb': 'phr.v.',
    'phr.v.': 'phr.v.',
    idiom: 'idiom',
  }
  return labels[normalized] ?? value
}

function formatUnitKind(kind: VocabUnit['kind']) {
  if (kind === 'phrasalVerb') return 'phr.v.'
  if (kind === 'idiom') return 'idiom'
  if (kind === 'phrase') return 'phrase'
  return 'word'
}

export function DefinitionPopover({ unit, onClose }: DefinitionPopoverProps) {
  const hasIpa = Boolean(unit.ipa.us || unit.ipa.uk)
  const speechAvailable = typeof window !== 'undefined' && Boolean(window.speechSynthesis) && typeof SpeechSynthesisUtterance !== 'undefined'
  const overlayRef = useRef<HTMLDivElement>(null)
  const [placement, setPlacement] = useState<{ horizontal: 'right' | 'left'; vertical: 'aligned' | 'above' }>({ horizontal: 'right', vertical: 'aligned' })

  useLayoutEffect(() => {
    function updatePlacement() {
      const overlay = overlayRef.current
      if (!overlay) return
      const rect = overlay.getBoundingClientRect()
      setPlacement({
        horizontal: rect.right > window.innerWidth - 16 ? 'left' : 'right',
        vertical: rect.bottom > window.innerHeight - 16 ? 'above' : 'aligned',
      })
    }

    updatePlacement()
    window.addEventListener('resize', updatePlacement)
    window.addEventListener('scroll', updatePlacement, true)
    return () => {
      window.removeEventListener('resize', updatePlacement)
      window.removeEventListener('scroll', updatePlacement, true)
    }
  }, [unit])

  const metadata = unit.partOfSpeech?.length
    ? unit.partOfSpeech.map(formatPartOfSpeech)
    : [formatUnitKind(unit.kind)]

  return (
    <div ref={overlayRef} className={`definition-overlay sheet-surface definition-overlay--${placement.horizontal} definition-overlay--${placement.vertical}`} role="dialog" aria-label={`${unit.lemma}释义`} data-definition-overlay="true">
      <div className="definition-overlay__header">
        <div className="definition-overlay__meta">
          <div className="definition-overlay__identity">
            <h3>{unit.lemma}</h3>
            <span className="definition-overlay__pos">{metadata.join(' · ')}</span>
          </div>
          {hasIpa && (
            <div className="definition-pronunciation">
              {unit.ipa.us && (
                <button className="speech-button" type="button" disabled={!speechAvailable} aria-label="播放 US 发音" onClick={() => speakEnglish(unit.lemma, 'en-US')}>
                  US {unit.ipa.us}
                </button>
              )}
              {unit.ipa.uk && (
                <button className="speech-button" type="button" disabled={!speechAvailable} aria-label="播放 UK 发音" onClick={() => speakEnglish(unit.lemma, 'en-GB')}>
                  UK {unit.ipa.uk}
                </button>
              )}
            </div>
          )}
        </div>
        <button className="sheet-close" type="button" aria-label="关闭释义" onClick={onClose}>×</button>
      </div>

      <DefinitionSection title="当前语境中文义"><p>{unit.definitions.contextualZh}</p></DefinitionSection>
      {unit.definitions.commonZh.length > 0 && (
        <DefinitionSection title="常用中文义"><DefinitionInlineText items={unit.definitions.commonZh} /></DefinitionSection>
      )}
      {unit.definitions.conciseEn && (
        <DefinitionSection title="简明英文释义"><p>{unit.definitions.conciseEn}</p></DefinitionSection>
      )}
      {unit.definitions.otherZh && unit.definitions.otherZh.length > 0 && (
        <DefinitionSection title="其他常见义"><DefinitionInlineText items={unit.definitions.otherZh} /></DefinitionSection>
      )}
      {unit.collocations && unit.collocations.length > 0 && (
        <DefinitionSection title="搭配"><DefinitionInlineText items={unit.collocations} /></DefinitionSection>
      )}
      {unit.morphology && unit.morphology.length > 0 && (
        <DefinitionSection title="morphology"><DefinitionInlineText items={unit.morphology} /></DefinitionSection>
      )}
    </div>
  )
}
