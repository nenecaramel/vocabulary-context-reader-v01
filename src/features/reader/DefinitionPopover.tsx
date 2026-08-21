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

function DefinitionList({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  )
}

export function DefinitionPopover({ unit, onClose }: DefinitionPopoverProps) {
  const hasIpa = Boolean(unit.ipa.us || unit.ipa.uk)
  const speechAvailable = typeof window !== 'undefined' && Boolean(window.speechSynthesis) && typeof SpeechSynthesisUtterance !== 'undefined'
  const overlayRef = useRef<HTMLDivElement>(null)
  const [placement, setPlacement] = useState<'right' | 'left'>('right')

  useLayoutEffect(() => {
    const overlay = overlayRef.current
    if (!overlay) return
    const rect = overlay.getBoundingClientRect()
    setPlacement(rect.right > window.innerWidth - 16 ? 'left' : 'right')
  }, [unit])

  return (
    <div ref={overlayRef} className={`definition-overlay definition-overlay--${placement}`} role="dialog" aria-label={`${unit.lemma}释义`} data-definition-overlay="true">
      <div className="definition-overlay__header">
        <h3>{unit.lemma}</h3>
        <button type="button" aria-label="关闭释义" onClick={onClose}>×</button>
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

      {unit.partOfSpeech && unit.partOfSpeech.length > 0 && (
        <DefinitionSection title="词性"><DefinitionList items={unit.partOfSpeech} /></DefinitionSection>
      )}
      <DefinitionSection title="当前语境中文义"><p>{unit.definitions.contextualZh}</p></DefinitionSection>
      {unit.definitions.commonZh.length > 0 && (
        <DefinitionSection title="常用中文义"><DefinitionList items={unit.definitions.commonZh} /></DefinitionSection>
      )}
      {unit.definitions.conciseEn && (
        <DefinitionSection title="简明英文释义"><p>{unit.definitions.conciseEn}</p></DefinitionSection>
      )}
      {unit.definitions.otherZh && unit.definitions.otherZh.length > 0 && (
        <DefinitionSection title="其他常见义"><DefinitionList items={unit.definitions.otherZh} /></DefinitionSection>
      )}
      {unit.collocations && unit.collocations.length > 0 && (
        <DefinitionSection title="搭配"><DefinitionList items={unit.collocations} /></DefinitionSection>
      )}
      {unit.morphology && unit.morphology.length > 0 && (
        <DefinitionSection title="morphology"><DefinitionList items={unit.morphology} /></DefinitionSection>
      )}
    </div>
  )
}
