import { describe, expect, it } from 'vitest'
import { findFirstEnglishOccurrence, getBlockLabel } from './navigation'
import { validPackInput } from '../../test/fixtures'

describe('reader navigation helpers', () => {
  it('finds the first English occurrence for a unit in stream order', () => {
    expect(findFirstEnglishOccurrence(validPackInput, 'u-take-part')).toEqual({
      blockId: 'b-school-project',
      occurrenceId: 'o-en-1',
    })
  })

  it('uses a type and number fallback when a block has no title', () => {
    const block = { ...validPackInput.blocks[0], title: undefined, type: 'example' as const }

    expect(getBlockLabel(block, 1)).toBe('Example 2')
  })
})
