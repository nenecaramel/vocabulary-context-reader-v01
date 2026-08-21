import type { VocabPack, VocabUnit } from '../../domain/vocabPack'
import { ContextBlock } from './ContextBlock'
import type { TargetToken } from './TargetOccurrence'

type ReadingStreamProps = {
  pack: VocabPack
  expandedTranslationIds: Set<string>
  onToggleTranslation: (blockId: string) => void
  unitById: Map<string, VocabUnit>
  activeOccurrenceId: string | null
  highlightedOccurrenceId: string | null
  onTargetActivate: (token: TargetToken, element: HTMLButtonElement) => void
  onCloseDefinition: () => void
}

export function ReadingStream({
  pack,
  expandedTranslationIds,
  onToggleTranslation,
  unitById,
  activeOccurrenceId,
  highlightedOccurrenceId,
  onTargetActivate,
  onCloseDefinition,
}: ReadingStreamProps) {
  return (
    <section className="reading-content" aria-label="连续阅读正文">
      {pack.blocks.map((block, index) => (
        <ContextBlock
          key={block.id}
          block={block}
          index={index}
          expanded={expandedTranslationIds.has(block.id)}
          unitById={unitById}
          activeOccurrenceId={activeOccurrenceId}
          highlightedOccurrenceId={highlightedOccurrenceId}
          onTargetActivate={onTargetActivate}
          onCloseDefinition={onCloseDefinition}
          onToggleTranslation={() => onToggleTranslation(block.id)}
        />
      ))}
    </section>
  )
}
