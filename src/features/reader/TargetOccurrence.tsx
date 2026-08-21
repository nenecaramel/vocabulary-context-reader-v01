import type { RichToken } from '../../domain/vocabPack'

export type TargetToken = Extract<RichToken, { type: 'target' }>

type TargetOccurrenceProps = {
  token: TargetToken
  active: boolean
  highlighted: boolean
  onActivate: (token: TargetToken, element: HTMLButtonElement) => void
}

export function TargetOccurrence({ token, active, highlighted, onActivate }: TargetOccurrenceProps) {
  return (
    <button
      className={`reader-target${active ? ' reader-target--active' : ''}${highlighted ? ' reader-target--highlighted' : ''}`}
      type="button"
      aria-expanded={active}
      aria-label={token.text}
      data-target-occurrence="true"
      data-occurrence-id={token.occurrenceId}
      data-unit-id={token.unitId}
      onClick={(event) => onActivate(token, event.currentTarget)}
    >
      {token.text}
    </button>
  )
}
