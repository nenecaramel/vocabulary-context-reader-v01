import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { validPackInput } from '../test/fixtures'
import type { ReadingProgress } from '../domain/progress'
import {
  deletePack,
  duplicatePack,
  getPack,
  listPacks,
  putPack,
} from './packsRepository'
import { resetDatabaseForTests } from './db'
import { getProgress, putProgress, resetProgress } from './progressRepository'

const progress: ReadingProgress = {
  packId: validPackInput.id,
  viewedBlockIds: ['b-school-project'],
  encounteredUnitIds: ['u-take-part'],
  lastBlockId: 'b-school-project',
  scrollTop: 184,
  updatedAt: '2026-08-21T10:00:00.000Z',
}

describe('IndexedDB repositories', () => {
  beforeEach(async () => {
    await resetDatabaseForTests()
  })

  it('stores pack data and lists lightweight pack summaries', async () => {
    await putPack(validPackInput)

    await expect(getPack(validPackInput.id)).resolves.toEqual(validPackInput)
    await expect(listPacks()).resolves.toEqual([
      {
        id: validPackInput.id,
        name: validPackInput.name,
        unitCount: 2,
        blockCount: 1,
      },
    ])
  })

  it('stores, reads, and resets reading progress', async () => {
    await putProgress(progress)

    await expect(getProgress(progress.packId)).resolves.toEqual(progress)
    await resetProgress(progress.packId)
    await expect(getProgress(progress.packId)).resolves.toBeNull()
  })

  it('deletes progress when its pack is deleted', async () => {
    await putPack(validPackInput)
    await putProgress(progress)

    await deletePack(validPackInput.id)

    await expect(getPack(validPackInput.id)).resolves.toBeNull()
    await expect(getProgress(validPackInput.id)).resolves.toBeNull()
    await expect(listPacks()).resolves.toEqual([])
  })

  it('duplicates a pack with a new identity without copying reading progress', async () => {
    await putPack(validPackInput)
    await putProgress(progress)

    const duplicate = await duplicatePack(validPackInput.id, 'pack-copy', 'School Project copy')

    expect(duplicate).toMatchObject({ id: 'pack-copy', name: 'School Project copy' })
    expect(duplicate.units.map((unit) => unit.id)).toEqual(validPackInput.units.map((unit) => unit.id))
    expect(duplicate.blocks.map((block) => block.id)).toEqual(validPackInput.blocks.map((block) => block.id))
    await expect(getProgress('pack-copy')).resolves.toBeNull()
    await expect(getPack('pack-copy')).resolves.toEqual(duplicate)
  })
})
