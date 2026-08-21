export const vocabUnitKinds = ['word', 'phrase', 'phrasalVerb', 'idiom'] as const
export type VocabUnitKind = (typeof vocabUnitKinds)[number]

export type VocabPack = {
  schemaVersion: 1
  id: string
  name: string
  createdAt: string
  units: VocabUnit[]
  blocks: ReadingBlock[]
}

export type VocabUnit = {
  id: string
  lemma: string
  kind: VocabUnitKind
  partOfSpeech?: string[]
  ipa: {
    us?: string
    uk?: string
  }
  definitions: {
    contextualZh: string
    commonZh: string[]
    conciseEn?: string
    otherZh?: string[]
  }
  collocations?: string[]
  morphology?: string[]
}

export type RichToken =
  | { type: 'text'; text: string }
  | { type: 'target'; text: string; unitId: string; occurrenceId: string }

export type ReadingBlock = {
  id: string
  type: 'context' | 'example'
  title?: string
  english: RichToken[]
  translation: RichToken[]
}
