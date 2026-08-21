import { describe, expect, it } from 'vitest'
import { validPackInput } from '../test/fixtures'
import { parseVocabPack, VocabPackValidationError } from './validation'

function issuesFor(input: unknown) {
  try {
    parseVocabPack(input)
  } catch (error) {
    if (error instanceof VocabPackValidationError) {
      return error.issues
    }
    throw error
  }

  throw new Error('Expected parseVocabPack to reject the input')
}

describe('parseVocabPack', () => {
  it('parses a valid structured pack without changing inflected target text', () => {
    const pack = parseVocabPack(validPackInput)

    expect(pack.schemaVersion).toBe(1)
    expect(pack.units[0].lemma).toBe('take part')
    expect(pack.blocks[0].english[1]).toMatchObject({ type: 'target', text: 'took part' })
  })

  it('rejects unsupported schema versions with a field-level issue', () => {
    const issues = issuesFor({ ...validPackInput, schemaVersion: 2 })

    expect(issues).toContainEqual({
      path: 'schemaVersion',
      message: 'Unsupported schemaVersion: 2',
    })
  })

  it('rejects duplicate unit ids', () => {
    const input = structuredClone(validPackInput)
    input.units.push({ ...input.units[0] })

    expect(issuesFor(input)).toContainEqual({
      path: 'units[2].id',
      message: 'Duplicate unit id: u-take-part',
    })
  })

  it('rejects target tokens that reference an unknown unit', () => {
    const input = structuredClone(validPackInput)
    input.blocks[0].english[1] = {
      type: 'target',
      text: 'took part',
      unitId: 'u17',
      occurrenceId: 'o-en-1',
    }

    expect(issuesFor(input)).toContainEqual({
      path: 'blocks[0].english[1].unitId',
      message: 'Unknown unit id: u17',
    })
  })

  it('rejects units that never occur in English target tokens', () => {
    const input = structuredClone(validPackInput)
    input.units.push({
      id: 'u-uncovered',
      lemma: 'uncovered',
      kind: 'word',
      ipa: {},
      definitions: { contextualZh: '未覆盖', commonZh: ['未覆盖'] },
    })

    expect(issuesFor(input)).toContainEqual({
      path: 'units[2].id',
      message: 'Unit is not referenced by an English target token: u-uncovered',
    })
  })

  it('rejects duplicate occurrence ids across English and Chinese tokens', () => {
    const input = structuredClone(validPackInput)
    input.blocks[0].translation[1] = {
      type: 'target',
      text: '参加',
      unitId: 'u-take-part',
      occurrenceId: 'o-en-1',
    }

    expect(issuesFor(input)).toContainEqual({
      path: 'blocks[0].translation[1].occurrenceId',
      message: 'Duplicate occurrence id: o-en-1',
    })
  })

  it('rejects an empty blocks array and non-array collections', () => {
    expect(issuesFor({ ...validPackInput, blocks: [] })).toContainEqual({
      path: 'blocks',
      message: 'blocks must contain at least one item',
    })

    expect(issuesFor({ ...validPackInput, units: 'not-an-array' })).toContainEqual({
      path: 'units',
      message: 'Expected an array',
    })
  })
})
