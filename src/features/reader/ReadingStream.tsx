import type { VocabPack } from '../../domain/vocabPack'
import { ContextBlock } from './ContextBlock'

type ReadingStreamProps = {
  pack: VocabPack
  expandedTranslationIds: Set<string>
  onToggleTranslation: (blockId: string) => void
}

export function ReadingStream({ pack, expandedTranslationIds, onToggleTranslation }: ReadingStreamProps) {
  return (
    <section className="reading-content" aria-label="连续阅读正文">
      {pack.blocks.map((block, index) => (
        <ContextBlock
          key={block.id}
          block={block}
          index={index}
          expanded={expandedTranslationIds.has(block.id)}
          onToggleTranslation={() => onToggleTranslation(block.id)}
        />
      ))}
    </section>
  )
}
