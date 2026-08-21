import type { RichToken } from '../../domain/vocabPack'

export type TargetToken = Extract<RichToken, { type: 'target' }>

type TargetOccurrenceProps = {
  token: TargetToken
  active: boolean
  onActivate: (token: TargetToken, element: HTMLButtonElement) => void
}

export function TargetOccurrence({ token, active, onActivate }: TargetOccurrenceProps) {
  return (
    <button
      className={`reader-target${active ? ' reader-target--active' : ''}`}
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
