type TranslationToggleProps = {
  blockId: string
  label: string
  expanded: boolean
  onToggle: () => void
  children: React.ReactNode
}

export function TranslationToggle({ blockId, label, expanded, onToggle, children }: TranslationToggleProps) {
  const translationId = `translation-${blockId}`

  return (
    <div className="translation-section">
      <button
        className="translation-toggle"
        type="button"
        aria-controls={translationId}
        aria-expanded={expanded}
        onClick={onToggle}
      >
        {expanded ? `折叠翻译：${label}` : `展开翻译：${label}`}
      </button>
      {expanded && <div id={translationId} className="reading-line reading-line--translation" data-testid={translationId}>{children}</div>}
    </div>
  )
}
