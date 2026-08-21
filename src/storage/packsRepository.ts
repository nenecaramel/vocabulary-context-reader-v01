import type { VocabPack } from '../domain/vocabPack'
import { deletePackAndProgress, readAllStore, readStore, writeStore, PACKS_STORE } from './db'

export type PackSummary = {
  id: string
  name: string
  unitCount: number
  blockCount: number
}

export async function listPacks(): Promise<PackSummary[]> {
  const packs = await readAllStore<VocabPack>(PACKS_STORE)
  return packs.map((pack) => ({
    id: pack.id,
    name: pack.name,
    unitCount: pack.units.length,
    blockCount: pack.blocks.length,
  }))
}

export async function getPack(id: string): Promise<VocabPack | null> {
  return (await readStore<VocabPack>(PACKS_STORE, id)) ?? null
}

export async function putPack(pack: VocabPack): Promise<void> {
  await writeStore(PACKS_STORE, pack)
}

export async function deletePack(id: string): Promise<void> {
  await deletePackAndProgress(id)
}

export async function duplicatePack(id: string, newId: string, newName: string): Promise<VocabPack> {
  const existing = await getPack(id)
  if (!existing) {
    throw new Error(`Pack not found: ${id}`)
  }

  const duplicate = structuredClone(existing)
  duplicate.id = newId
  duplicate.name = newName
  await putPack(duplicate)
  return duplicate
}
