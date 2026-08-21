import type { VocabPack } from '../../domain/vocabPack'
import { getBlockLabel } from './navigation'
import { useOverlayDismiss } from '../../shared/useOverlayDismiss'

type TocDrawerProps = {
  pack: VocabPack
  onClose: () => void
  onSelectBlock: (blockId: string) => void
}

export function TocDrawer({ pack, onClose, onSelectBlock }: TocDrawerProps) {
  const drawerRef = useOverlayDismiss<HTMLElement>(onClose)

  function selectBlock(blockId: string) {
    onClose()
    window.setTimeout(() => onSelectBlock(blockId), 0)
  }

  return (
    <div className="drawer-backdrop">
      <aside ref={drawerRef} className="reader-drawer sheet-surface" role="dialog" aria-modal="true" aria-label="目录">
        <div className="reader-drawer__header">
          <h2>目录</h2>
        </div>
        <ol className="reader-drawer__list reader-drawer__list--numbered">
          {pack.blocks.map((block, index) => (
            <li key={block.id}>
              <button type="button" onClick={() => selectBlock(block.id)}>{getBlockLabel(block, index)}</button>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  )
}
