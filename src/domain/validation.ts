import {
  type ReadingBlock,
  type RichToken,
  type VocabPack,
  type VocabUnit,
  vocabUnitKinds,
} from './vocabPack'

export type VocabPackValidationIssue = {
  path: string
  message: string
}

export class VocabPackValidationError extends Error {
  constructor(public readonly issues: VocabPackValidationIssue[]) {
    super('Invalid vocab pack')
    this.name = 'VocabPackValidationError'
  }
}

type RecordLike = Record<string, unknown>

function isRecord(value: unknown): value is RecordLike {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function issue(issues: VocabPackValidationIssue[], path: string, message: string) {
  issues.push({ path, message })
}

function requiredString(record: RecordLike, key: string, path: string, issues: VocabPackValidationIssue[]) {
  const value = record[key]
  if (!isNonEmptyString(value)) {
    issue(issues, path, 'Expected a non-empty string')
  }
}

function optionalString(record: RecordLike, key: string, path: string, issues: VocabPackValidationIssue[]) {
  if (key in record && typeof record[key] !== 'string') {
    issue(issues, path, 'Expected a string')
  }
}

function stringArray(record: RecordLike, key: string, path: string, issues: VocabPackValidationIssue[]) {
  const value = record[key]
  if (!Array.isArray(value)) {
    issue(issues, path, 'Expected an array')
    return
  }

  value.forEach((item, index) => {
    if (typeof item !== 'string') {
      issue(issues, `${path}[${index}]`, 'Expected a string')
    }
  })
}

function optionalStringArray(record: RecordLike, key: string, path: string, issues: VocabPackValidationIssue[]) {
  if (key in record) {
    stringArray(record, key, path, issues)
  }
}

function validateUnit(
  value: unknown,
  path: string,
  issues: VocabPackValidationIssue[],
  unitIds: Map<string, number>,
  index: number,
) {
  if (!isRecord(value)) {
    issue(issues, path, 'Expected an object')
    return
  }

  requiredString(value, 'id', `${path}.id`, issues)
  const id = value.id
  if (isNonEmptyString(id)) {
    if (unitIds.has(id)) {
      issue(issues, `${path}.id`, `Duplicate unit id: ${id}`)
    } else {
      unitIds.set(id, index)
    }
  }

  requiredString(value, 'lemma', `${path}.lemma`, issues)
  if (!vocabUnitKinds.includes(value.kind as (typeof vocabUnitKinds)[number])) {
    issue(issues, `${path}.kind`, `Unsupported unit kind: ${String(value.kind)}`)
  }
  optionalStringArray(value, 'partOfSpeech', `${path}.partOfSpeech`, issues)

  if (!isRecord(value.ipa)) {
    issue(issues, `${path}.ipa`, 'Expected an object')
  } else {
    optionalString(value.ipa, 'us', `${path}.ipa.us`, issues)
    optionalString(value.ipa, 'uk', `${path}.ipa.uk`, issues)
  }

  if (!isRecord(value.definitions)) {
    issue(issues, `${path}.definitions`, 'Expected an object')
  } else {
    requiredString(value.definitions, 'contextualZh', `${path}.definitions.contextualZh`, issues)
    stringArray(value.definitions, 'commonZh', `${path}.definitions.commonZh`, issues)
    optionalString(value.definitions, 'conciseEn', `${path}.definitions.conciseEn`, issues)
    optionalStringArray(value.definitions, 'otherZh', `${path}.definitions.otherZh`, issues)
  }

  optionalStringArray(value, 'collocations', `${path}.collocations`, issues)
  optionalStringArray(value, 'morphology', `${path}.morphology`, issues)
}

function validateToken(
  value: unknown,
  path: string,
  issues: VocabPackValidationIssue[],
  unitIds: Map<string, number>,
  occurrenceIds: Set<string>,
  englishUnitIds: Set<string>,
  isEnglish: boolean,
): RichToken | null {
  if (!isRecord(value)) {
    issue(issues, path, 'Expected an object')
    return null
  }

  const tokenType = value.type
  if (tokenType !== 'text' && tokenType !== 'target') {
    issue(issues, `${path}.type`, `Unsupported token type: ${String(tokenType)}`)
    return null
  }

  requiredString(value, 'text', `${path}.text`, issues)
  if (tokenType === 'text') {
    return { type: 'text', text: typeof value.text === 'string' ? value.text : '' }
  }

  requiredString(value, 'unitId', `${path}.unitId`, issues)
  requiredString(value, 'occurrenceId', `${path}.occurrenceId`, issues)

  const unitId = value.unitId
  if (isNonEmptyString(unitId)) {
    if (!unitIds.has(unitId)) {
      issue(issues, `${path}.unitId`, `Unknown unit id: ${unitId}`)
    } else if (isEnglish) {
      englishUnitIds.add(unitId)
    }
  }

  const occurrenceId = value.occurrenceId
  if (isNonEmptyString(occurrenceId)) {
    if (occurrenceIds.has(occurrenceId)) {
      issue(issues, `${path}.occurrenceId`, `Duplicate occurrence id: ${occurrenceId}`)
    } else {
      occurrenceIds.add(occurrenceId)
    }
  }

  return {
    type: 'target',
    text: typeof value.text === 'string' ? value.text : '',
    unitId: typeof unitId === 'string' ? unitId : '',
    occurrenceId: typeof occurrenceId === 'string' ? occurrenceId : '',
  }
}

function validateBlock(
  value: unknown,
  path: string,
  issues: VocabPackValidationIssue[],
  blockIds: Set<string>,
  unitIds: Map<string, number>,
  occurrenceIds: Set<string>,
  englishUnitIds: Set<string>,
  index: number,
): ReadingBlock | null {
  if (!isRecord(value)) {
    issue(issues, path, 'Expected an object')
    return null
  }

  requiredString(value, 'id', `${path}.id`, issues)
  if (isNonEmptyString(value.id)) {
    if (blockIds.has(value.id)) {
      issue(issues, `${path}.id`, `Duplicate block id: ${value.id}`)
    } else {
      blockIds.add(value.id)
    }
  }

  if (value.type !== 'context' && value.type !== 'example') {
    issue(issues, `${path}.type`, `Unsupported block type: ${String(value.type)}`)
  }
  optionalString(value, 'title', `${path}.title`, issues)

  const english = value.english
  const translation = value.translation
  if (!Array.isArray(english)) {
    issue(issues, `${path}.english`, 'Expected an array')
  } else if (english.length === 0) {
    issue(issues, `${path}.english`, 'english must contain at least one token')
  }
  if (!Array.isArray(translation)) {
    issue(issues, `${path}.translation`, 'Expected an array')
  } else if (translation.length === 0) {
    issue(issues, `${path}.translation`, 'translation must contain at least one token')
  }

  const englishTokens = Array.isArray(english)
    ? english.map((token, tokenIndex) =>
        validateToken(
          token,
          `${path}.english[${tokenIndex}]`,
          issues,
          unitIds,
          occurrenceIds,
          englishUnitIds,
          true,
        ),
      )
    : []
  const translationTokens = Array.isArray(translation)
    ? translation.map((token, tokenIndex) =>
        validateToken(
          token,
          `${path}.translation[${tokenIndex}]`,
          issues,
          unitIds,
          occurrenceIds,
          englishUnitIds,
          false,
        ),
      )
    : []

  if (!isNonEmptyString(value.id) || (value.type !== 'context' && value.type !== 'example')) {
    return null
  }

  return {
    id: value.id,
    type: value.type,
    ...(typeof value.title === 'string' ? { title: value.title } : {}),
    english: englishTokens.filter((token): token is RichToken => token !== null),
    translation: translationTokens.filter((token): token is RichToken => token !== null),
  }
}

export function parseVocabPack(input: unknown): VocabPack {
  const issues: VocabPackValidationIssue[] = []
  if (!isRecord(input)) {
    throw new VocabPackValidationError([{ path: '', message: 'Expected an object' }])
  }

  if (input.schemaVersion !== 1) {
    issue(issues, 'schemaVersion', `Unsupported schemaVersion: ${String(input.schemaVersion)}`)
  }
  requiredString(input, 'id', 'id', issues)
  requiredString(input, 'name', 'name', issues)
  requiredString(input, 'createdAt', 'createdAt', issues)

  const units = input.units
  const blocks = input.blocks
  if (!Array.isArray(units)) {
    issue(issues, 'units', 'Expected an array')
  } else if (units.length === 0) {
    issue(issues, 'units', 'units must contain at least one item')
  }
  if (!Array.isArray(blocks)) {
    issue(issues, 'blocks', 'Expected an array')
  } else if (blocks.length === 0) {
    issue(issues, 'blocks', 'blocks must contain at least one item')
  }

  const unitIds = new Map<string, number>()
  if (Array.isArray(units)) {
    units.forEach((unit, index) => validateUnit(unit, `units[${index}]`, issues, unitIds, index))
  }

  const blockIds = new Set<string>()
  const occurrenceIds = new Set<string>()
  const englishUnitIds = new Set<string>()
  const parsedBlocks = Array.isArray(blocks)
    ? blocks.map((block, index) =>
        validateBlock(
          block,
          `blocks[${index}]`,
          issues,
          blockIds,
          unitIds,
          occurrenceIds,
          englishUnitIds,
          index,
        ),
      )
    : []

  unitIds.forEach((index, id) => {
    if (!englishUnitIds.has(id)) {
      issue(issues, `units[${index}].id`, `Unit is not referenced by an English target token: ${id}`)
    }
  })

  if (issues.length > 0) {
    throw new VocabPackValidationError(issues)
  }

  return {
    schemaVersion: 1,
    id: input.id as string,
    name: input.name as string,
    createdAt: input.createdAt as string,
    units: units as VocabUnit[],
    blocks: parsedBlocks as ReadingBlock[],
  }
}
