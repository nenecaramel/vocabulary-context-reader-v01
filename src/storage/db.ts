const DATABASE_NAME = 'vocabulary-context-reader'
const DATABASE_VERSION = 1
const PACKS_STORE = 'packs'
const PROGRESS_STORE = 'progress'

let databasePromise: Promise<IDBDatabase> | undefined

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
  })
}

function transactionComplete(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB transaction failed'))
    transaction.onabort = () => reject(transaction.error ?? new Error('IndexedDB transaction aborted'))
  })
}

export function openDatabase(): Promise<IDBDatabase> {
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)

      request.onupgradeneeded = () => {
        const database = request.result
        if (!database.objectStoreNames.contains(PACKS_STORE)) {
          database.createObjectStore(PACKS_STORE, { keyPath: 'id' })
        }
        if (!database.objectStoreNames.contains(PROGRESS_STORE)) {
          database.createObjectStore(PROGRESS_STORE, { keyPath: 'packId' })
        }
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error ?? new Error('Unable to open IndexedDB'))
    })
  }

  return databasePromise
}

export async function readStore<T>(storeName: string, key: IDBValidKey): Promise<T | undefined> {
  const database = await openDatabase()
  const transaction = database.transaction(storeName, 'readonly')
  const result = await requestResult<T | undefined>(transaction.objectStore(storeName).get(key))
  await transactionComplete(transaction)
  return result
}

export async function readAllStore<T>(storeName: string): Promise<T[]> {
  const database = await openDatabase()
  const transaction = database.transaction(storeName, 'readonly')
  const result = await requestResult<T[]>(transaction.objectStore(storeName).getAll())
  await transactionComplete(transaction)
  return result
}

export async function writeStore<T extends object>(storeName: string, value: T): Promise<void> {
  const database = await openDatabase()
  const transaction = database.transaction(storeName, 'readwrite')
  transaction.objectStore(storeName).put(value)
  await transactionComplete(transaction)
}

export async function deleteFromStore(storeName: string, key: IDBValidKey): Promise<void> {
  const database = await openDatabase()
  const transaction = database.transaction(storeName, 'readwrite')
  transaction.objectStore(storeName).delete(key)
  await transactionComplete(transaction)
}

export async function deletePackAndProgress(packId: string): Promise<void> {
  const database = await openDatabase()
  const transaction = database.transaction([PACKS_STORE, PROGRESS_STORE], 'readwrite')
  transaction.objectStore(PACKS_STORE).delete(packId)
  transaction.objectStore(PROGRESS_STORE).delete(packId)
  await transactionComplete(transaction)
}

export { PACKS_STORE, PROGRESS_STORE }

export async function resetDatabaseForTests(): Promise<void> {
  if (databasePromise) {
    const database = await databasePromise
    database.close()
    databasePromise = undefined
  }

  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(DATABASE_NAME)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error ?? new Error('Unable to reset IndexedDB'))
    request.onblocked = () => resolve()
  })
}
