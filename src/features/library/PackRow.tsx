import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { PackSummary } from '../../storage/packsRepository'
import { useMenuDismiss } from '../../shared/useMenuDismiss'

type PackRowProps = {
  pack: PackSummary
  onDelete: (pack: PackSummary) => void
  onDuplicate: (pack: PackSummary) => void
  onExport: (pack: PackSummary) => void
}

export function PackRow({ pack, onDelete, onDuplicate, onExport }: PackRowProps) {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useMenuDismiss<HTMLDivElement>(() => setIsOpen(false))

  return (
    <li className="pack-row">
      <Link className="pack-row__main" to={`/packs/${pack.id}`}>
        <span className="pack-row__name">{pack.name}</span>
        <span className="pack-row__meta">
          {pack.unitCount} units · {pack.blockCount} contexts
        </span>
      </Link>
      <div ref={menuRef} className="pack-row__menu">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-haspopup="menu"
          aria-label="更多操作"
          onClick={() => setIsOpen((open) => !open)}
        >
          更多
        </button>
        {isOpen && <div className="menu-surface pack-row__actions" role="menu">
          <button className="menu-item" type="button" role="menuitem" onClick={() => { setIsOpen(false); onDuplicate(pack) }}>
            复制
          </button>
          <button className="menu-item" type="button" role="menuitem" onClick={() => { setIsOpen(false); onExport(pack) }}>
            导出
          </button>
          <button className="menu-item" type="button" role="menuitem" onClick={() => { setIsOpen(false); onDelete(pack) }}>
            删除
          </button>
        </div>}
      </div>
    </li>
  )
}
