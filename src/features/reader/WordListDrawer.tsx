import { useState } from 'react'
import type { VocabPack } from '../../domain/vocabPack'
import { useOverlayDismiss } from '../../shared/useOverlayDismiss'

type WordListDrawerProps = {
  pack: VocabPack
  onClose: () => void
  onSelectUnit: (unitId: string) => void
}

export function WordListDrawer({ pack, onClose, onSelectUnit }: WordListDrawerProps) {
  const drawerRef = useOverlayDismiss<HTMLElement>(onClose)
  const [query, setQuery] = useState('')
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const units = pack.units.filter((unit) => unit.lemma.toLocaleLowerCase().includes(normalizedQuery))

  function selectUnit(unitId: string) {
    onClose()
    window.setTimeout(() => onSelectUnit(unitId), 0)
  }

  return (
    <div className="drawer-backdrop">
      <aside ref={drawerRef} className="reader-drawer sheet-surface" role="dialog" aria-modal="true" aria-label="词表">
        <div className="reader-drawer__header">
          <h2>词表</h2>
        </div>
        <label className="reader-drawer__search" style={{ marginBottom: 0 }}>
          <span className="visually-hidden">筛选词表</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="筛选词表" />
        </label>
        <ul className="reader-drawer__list">
          {units.map((unit) => (
            <li key={unit.id}>
              <button type="button" onClick={() => selectUnit(unit.id)}>{unit.lemma}</button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
