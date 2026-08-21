import type { VocabPack } from '../../domain/vocabPack'
import { getBlockLabel } from './navigation'

type TocDrawerProps = {
  pack: VocabPack
  onClose: () => void
  onSelectBlock: (blockId: string) => void
}

export function TocDrawer({ pack, onClose, onSelectBlock }: TocDrawerProps) {
  return (
    <div className="drawer-backdrop">
      <aside className="reader-drawer" role="dialog" aria-modal="true" aria-label="目录">
        <div className="reader-drawer__header">
          <h2>目录</h2>
          <button type="button" aria-label="关闭目录" onClick={onClose}>×</button>
        </div>
        <ol className="reader-drawer__list reader-drawer__list--numbered">
          {pack.blocks.map((block, index) => (
            <li key={block.id}>
              <button type="button" onClick={() => onSelectBlock(block.id)}>{getBlockLabel(block, index)}</button>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  )
}
