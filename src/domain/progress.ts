export type ReadingProgress = {
  packId: string
  viewedBlockIds: string[]
  encounteredUnitIds: string[]
  lastBlockId: string | null
  scrollTop: number
  updatedAt: string
}
