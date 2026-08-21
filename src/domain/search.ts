import type { RichToken, VocabPack } from './vocabPack'

export type SearchEntryType = 'unit' | 'en' | 'zh'

export type SearchEntry = {
  id: string
  type: SearchEntryType
  text: string
  blockId: string | null
  unitId: string | null
  occurrenceId: string | null
}

export type SearchResult = SearchEntry & {
  snippet: string
}

function tokenText(tokens: RichToken[]) {
  return tokens.map((token) => token.text).join('')
}

function firstEnglishLocation(pack: VocabPack, unitId: string) {
  for (const block of pack.blocks) {
    const target = block.english.find((token) => token.type === 'target' && token.unitId === unitId)
    if (target?.type === 'target') return { blockId: block.id, occurrenceId: target.occurrenceId }
  }
  return { blockId: null, occurrenceId: null }
}

export function buildSearchIndex(pack: VocabPack): SearchEntry[] {
  const unitEntries = pack.units.map((unit) => {
    const location = firstEnglishLocation(pack, unit.id)
    return {
      id: `unit:${unit.id}`,
      type: 'unit' as const,
      text: unit.lemma,
      blockId: location.blockId,
      unitId: unit.id,
      occurrenceId: location.occurrenceId,
    }
  })

  const blockEntries = pack.blocks.flatMap((block) => [
    {
      id: `en:${block.id}`,
      type: 'en' as const,
      text: tokenText(block.english),
      blockId: block.id,
      unitId: null,
      occurrenceId: null,
    },
    {
      id: `zh:${block.id}`,
      type: 'zh' as const,
      text: tokenText(block.translation),
      blockId: block.id,
      unitId: null,
      occurrenceId: null,
    },
  ])

  return [...unitEntries, ...blockEntries]
}

function createSnippet(text: string, normalizedQuery: string) {
  const lowerText = text.toLocaleLowerCase()
  const matchIndex = lowerText.indexOf(normalizedQuery)
  if (matchIndex < 0 || text.length <= 72) return text
  const start = Math.max(0, matchIndex - 28)
  const end = Math.min(text.length, matchIndex + normalizedQuery.length + 40)
  return `${start > 0 ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`
}

export function searchPack(index: SearchEntry[], query: string): SearchResult[] {
  const normalizedQuery = query.trim().toLocaleLowerCase()
  if (!normalizedQuery) return []

  return index
    .filter((entry) => entry.text.toLocaleLowerCase().includes(normalizedQuery))
    .map((entry) => ({ ...entry, snippet: createSnippet(entry.text, normalizedQuery) }))
}
