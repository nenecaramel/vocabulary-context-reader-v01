import type { ReadingBlock, RichToken } from '../../domain/vocabPack'
import { TranslationToggle } from './TranslationToggle'

type ContextBlockProps = {
  block: ReadingBlock
  index: number
  expanded: boolean
  onToggleTranslation: () => void
}

function renderTokens(tokens: RichToken[], tone: 'english' | 'translation') {
  return tokens.map((token, tokenIndex) => {
    if (token.type === 'text') {
      return <span key={`${token.type}-${tokenIndex}`}>{token.text}</span>
    }

    return (
      <span
        key={token.occurrenceId}
        className={tone === 'english' ? 'reader-target' : 'reader-target reader-target--translation'}
        data-occurrence-id={token.occurrenceId}
        data-unit-id={token.unitId}
      >
        {token.text}
      </span>
    )
  })
}

export function ContextBlock({ block, index, expanded, onToggleTranslation }: ContextBlockProps) {
  const label = block.title || `${block.type === 'context' ? 'Context' : 'Example'} ${index + 1}`

  return (
    <article className="reading-block" id={`block-${block.id}`} data-block-id={block.id} aria-labelledby={`block-title-${block.id}`}>
      <header className="reading-block__header">
        <p className="reading-block__meta">{block.type === 'context' ? 'Context' : 'Example'} {index + 1}</p>
        <h2 id={`block-title-${block.id}`}>{label}</h2>
      </header>
      <p className="reading-line reading-line--english">{renderTokens(block.english, 'english')}</p>
      <TranslationToggle blockId={block.id} label={label} expanded={expanded} onToggle={onToggleTranslation}>
        {renderTokens(block.translation, 'translation')}
      </TranslationToggle>
    </article>
  )
}
