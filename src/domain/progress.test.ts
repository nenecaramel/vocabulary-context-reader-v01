import { describe, expect, it } from 'vitest'
import { createInitialProgress, markBlockViewed } from './progress'
import { validPackInput } from '../test/fixtures'

describe('reading progress helpers', () => {
  it('records viewed blocks and English target units without duplicates', () => {
    const initial = createInitialProgress(validPackInput.id)
    const first = markBlockViewed(initial, validPackInput.blocks[0])
    const repeated = markBlockViewed(first, validPackInput.blocks[0])

    expect(first.viewedBlockIds).toEqual(['b-school-project'])
    expect(first.encounteredUnitIds).toEqual(['u-take-part', 'u-run'])
    expect(first.lastBlockId).toBe('b-school-project')
    expect(repeated).toBe(first)
  })

  it('keeps the pack id and scroll anchor when updating progress', () => {
    const initial = { ...createInitialProgress(validPackInput.id), scrollTop: 240 }
    const next = markBlockViewed(initial, validPackInput.blocks[0])

    expect(next.packId).toBe(validPackInput.id)
    expect(next.scrollTop).toBe(240)
    expect(next.updatedAt).toEqual(expect.any(String))
  })
})
