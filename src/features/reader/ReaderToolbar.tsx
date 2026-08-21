import { Link } from 'react-router-dom'
import type { VocabPack } from '../../domain/vocabPack'
import { useMenuDismiss } from '../../shared/useMenuDismiss'

type ReaderToolbarProps = {
  pack: VocabPack
  viewedBlockCount: number
  encounteredUnitCount: number
  isMoreOpen: boolean
  onToggleMore: () => void
  onExpandAll: () => void
  onCollapseAll: () => void
  onOpenWordList: () => void
  onOpenToc: () => void
  onOpenSearch: () => void
  onResetProgress: () => void
  onCloseMore: () => void
}

function ToolbarIcon({ name }: { name: 'search' | 'wordList' | 'toc' | 'more' }) {
  if (name === 'search') {
    return <svg className="toolbar-action__icon" aria-hidden="true" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="m16 16 4 4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" /></svg>
  }
  if (name === 'wordList') {
    return <svg className="toolbar-action__icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6h13M6 12h13M6 18h13" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" /><circle cx="3.5" cy="6" r=".8" fill="currentColor" /><circle cx="3.5" cy="12" r=".8" fill="currentColor" /><circle cx="3.5" cy="18" r=".8" fill="currentColor" /></svg>
  }
  if (name === 'toc') {
    return <svg className="toolbar-action__icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 6h14M5 12h14M5 18h14" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" /></svg>
  }
  return <svg className="toolbar-action__icon" aria-hidden="true" viewBox="0 0 24 24"><circle cx="6" cy="12" r="1.3" fill="currentColor" /><circle cx="12" cy="12" r="1.3" fill="currentColor" /><circle cx="18" cy="12" r="1.3" fill="currentColor" /></svg>
}

export function ReaderToolbar({
  pack,
  viewedBlockCount,
  encounteredUnitCount,
  isMoreOpen,
  onToggleMore,
  onExpandAll,
  onCollapseAll,
  onOpenWordList,
  onOpenToc,
  onOpenSearch,
  onResetProgress,
  onCloseMore,
}: ReaderToolbarProps) {
  const menuRef = useMenuDismiss<HTMLDivElement>(onCloseMore)

  return (
    <header className="reader-toolbar">
      <div className="reader-toolbar__inner">
        <Link className="reader-toolbar__back" to="/" aria-label="返回词包首页">
          ←
        </Link>
        <div className="reader-toolbar__title-group">
          <h1>{pack.name}</h1>
          <p>{viewedBlockCount} / {pack.blocks.length} contexts · {encounteredUnitCount} / {pack.units.length} units</p>
        </div>
        <nav className="reader-toolbar__actions" aria-label="阅读工具">
          <button type="button" aria-label="搜索" onClick={onOpenSearch}><ToolbarIcon name="search" /><span className="toolbar-action__label">搜索</span></button>
          <button type="button" aria-label="词表" onClick={onOpenWordList}><ToolbarIcon name="wordList" /><span className="toolbar-action__label">词表</span></button>
          <button type="button" aria-label="目录" onClick={onOpenToc}><ToolbarIcon name="toc" /><span className="toolbar-action__label">目录</span></button>
          <div ref={menuRef} className="reader-toolbar__menu">
            <button
              type="button"
              aria-expanded={isMoreOpen}
              aria-haspopup="menu"
              aria-label="更多"
              onClick={onToggleMore}
            >
              <ToolbarIcon name="more" /><span className="toolbar-action__label">更多</span>
            </button>
            {isMoreOpen && (
              <div className="menu-surface reader-menu" role="menu">
                <button className="menu-item" type="button" role="menuitem" onClick={onExpandAll}>
                  全部展开翻译
                </button>
                <button className="menu-item" type="button" role="menuitem" onClick={onCollapseAll}>
                  全部折叠翻译
                </button>
                <button className="menu-item" type="button" role="menuitem" onClick={onResetProgress}>
                  重置阅读进度
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}
