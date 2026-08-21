import type { ReadingBlock, VocabPack } from '../../domain/vocabPack'

export type EnglishOccurrenceLocation = {
  blockId: string
  occurrenceId: string
}

export function findFirstEnglishOccurrence(pack: VocabPack, unitId: string): EnglishOccurrenceLocation | null {
  for (const block of pack.blocks) {
    const occurrence = block.english.find((token) => token.type === 'target' && token.unitId === unitId)
    if (occurrence?.type === 'target') return { blockId: block.id, occurrenceId: occurrence.occurrenceId }
  }
  return null
}

export function getBlockLabel(block: ReadingBlock, index: number) {
  return block.title || `${block.type === 'context' ? 'Context' : 'Example'} ${index + 1}`
}
