import type { ReadingBlock } from './vocabPack'

export type ReadingProgress = {
  packId: string
  viewedBlockIds: string[]
  encounteredUnitIds: string[]
  lastBlockId: string | null
  scrollTop: number
  updatedAt: string
}

export function createInitialProgress(packId: string): ReadingProgress {
  return {
    packId,
    viewedBlockIds: [],
    encounteredUnitIds: [],
    lastBlockId: null,
    scrollTop: 0,
    updatedAt: new Date().toISOString(),
  }
}

export function markBlockViewed(progress: ReadingProgress, block: ReadingBlock): ReadingProgress {
  const viewedBlockIds = progress.viewedBlockIds.includes(block.id)
    ? progress.viewedBlockIds
    : [...progress.viewedBlockIds, block.id]
  const blockUnitIds = block.english.flatMap((token) => token.type === 'target' ? [token.unitId] : [])
  const encounteredUnitIds = [...new Set([...progress.encounteredUnitIds, ...blockUnitIds])]
  const changed = viewedBlockIds !== progress.viewedBlockIds
    || encounteredUnitIds.length !== progress.encounteredUnitIds.length
    || progress.lastBlockId !== block.id
  if (!changed) return progress

  return {
    ...progress,
    viewedBlockIds,
    encounteredUnitIds,
    lastBlockId: block.id,
    updatedAt: new Date().toISOString(),
  }
}
