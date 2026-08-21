import type { ReadingBlock, RichToken, VocabUnit } from '../../domain/vocabPack'
import { DefinitionPopover } from './DefinitionPopover'
import { getBlockLabel } from './navigation'
import { TargetOccurrence, type TargetToken } from './TargetOccurrence'
import { TranslationToggle } from './TranslationToggle'

type ContextBlockProps = {
  block: ReadingBlock
  index: number
  expanded: boolean
  unitById: Map<string, VocabUnit>
  activeOccurrenceId: string | null
  highlightedOccurrenceId: string | null
  onTargetActivate: (token: TargetToken, element: HTMLButtonElement) => void
  onCloseDefinition: () => void
  onToggleTranslation: () => void
}

function renderTokens(
  tokens: RichToken[],
  tone: 'english' | 'translation',
  unitById: Map<string, VocabUnit>,
  activeOccurrenceId: string | null,
  highlightedOccurrenceId: string | null,
  onTargetActivate: (token: TargetToken, element: HTMLButtonElement) => void,
  onCloseDefinition: () => void,
) {
  return tokens.map((token, tokenIndex) => {
    if (token.type === 'text') {
      return <span key={`${token.type}-${tokenIndex}`}>{token.text}</span>
    }

    if (tone === 'translation') {
      return <span key={token.occurrenceId} className="reader-target reader-target--translation" data-occurrence-id={token.occurrenceId} data-unit-id={token.unitId}>{token.text}</span>
    }

    const unit = unitById.get(token.unitId)
    if (!unit) return <span key={token.occurrenceId}>{token.text}</span>
    const active = activeOccurrenceId === token.occurrenceId
    const highlighted = highlightedOccurrenceId === token.occurrenceId

    return (
      <span className="target-anchor" key={token.occurrenceId}>
        <TargetOccurrence token={token} active={active} highlighted={highlighted} onActivate={onTargetActivate} />
        {active && <DefinitionPopover unit={unit} onClose={onCloseDefinition} />}
      </span>
    )
  })
}

export function ContextBlock({
  block,
  index,
  expanded,
  unitById,
  activeOccurrenceId,
  highlightedOccurrenceId,
  onTargetActivate,
  onCloseDefinition,
  onToggleTranslation,
}: ContextBlockProps) {
  const label = getBlockLabel(block, index)

  return (
    <article className="reading-block" id={`block-${block.id}`} data-block-id={block.id} aria-labelledby={`block-title-${block.id}`}>
      <header className="reading-block__header">
        <p className="reading-block__meta">{block.type === 'context' ? 'Context' : 'Example'} {index + 1}</p>
        <h2 id={`block-title-${block.id}`}>{label}</h2>
      </header>
      <div className="reading-line reading-line--english">{renderTokens(block.english, 'english', unitById, activeOccurrenceId, highlightedOccurrenceId, onTargetActivate, onCloseDefinition)}</div>
      <TranslationToggle blockId={block.id} label={label} expanded={expanded} onToggle={onToggleTranslation}>
        {renderTokens(block.translation, 'translation', unitById, activeOccurrenceId, highlightedOccurrenceId, onTargetActivate, onCloseDefinition)}
      </TranslationToggle>
    </article>
  )
}
