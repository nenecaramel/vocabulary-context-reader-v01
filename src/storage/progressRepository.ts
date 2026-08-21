import type { ReadingProgress } from '../domain/progress'
import { deleteFromStore, readStore, writeStore, PROGRESS_STORE } from './db'

export async function getProgress(packId: string): Promise<ReadingProgress | null> {
  return (await readStore<ReadingProgress>(PROGRESS_STORE, packId)) ?? null
}

export async function putProgress(progress: ReadingProgress): Promise<void> {
  await writeStore(PROGRESS_STORE, progress)
}

export async function resetProgress(packId: string): Promise<void> {
  await deleteFromStore(PROGRESS_STORE, packId)
}
