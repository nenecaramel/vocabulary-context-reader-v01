import { Link } from 'react-router-dom'
import type { VocabPack } from '../../domain/vocabPack'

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
}: ReaderToolbarProps) {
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
          <button type="button" aria-label="搜索" onClick={onOpenSearch}>搜索</button>
          <button type="button" aria-label="词表" onClick={onOpenWordList}>词表</button>
          <button type="button" aria-label="目录" onClick={onOpenToc}>目录</button>
          <div className="reader-toolbar__menu">
            <button
              type="button"
              aria-expanded={isMoreOpen}
              aria-haspopup="menu"
              aria-label="更多"
              onClick={onToggleMore}
            >
              更多
            </button>
            {isMoreOpen && (
              <div className="reader-menu" role="menu">
                <button type="button" role="menuitem" onClick={onExpandAll}>
                  全部展开翻译
                </button>
                <button type="button" role="menuitem" onClick={onCollapseAll}>
                  全部折叠翻译
                </button>
                <button type="button" role="menuitem" onClick={onResetProgress}>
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
