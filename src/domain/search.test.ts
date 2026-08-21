import { describe, expect, it } from 'vitest'
import { buildSearchIndex, searchPack } from './search'
import { validPackInput } from '../test/fixtures'

describe('pack search', () => {
  it('indexes units, English blocks, and Chinese blocks with locations', () => {
    const index = buildSearchIndex(validPackInput)

    expect(index.map((entry) => entry.type)).toEqual(['unit', 'unit', 'en', 'zh'])
    expect(index.find((entry) => entry.type === 'unit' && entry.unitId === 'u-take-part')).toMatchObject({
      blockId: 'b-school-project',
      occurrenceId: 'o-en-1',
    })
    expect(index.find((entry) => entry.type === 'zh')).toMatchObject({ blockId: 'b-school-project' })
  })

  it('trims queries, ignores case, and returns no results for an empty query', () => {
    const index = buildSearchIndex(validPackInput)

    expect(searchPack(index, '  TOOK PART ')).toEqual([
      expect.objectContaining({ type: 'en', blockId: 'b-school-project' }),
    ])
    expect(searchPack(index, '   ')).toEqual([])
    expect(searchPack(index, 'not present')).toEqual([])
  })
})
