import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { createDoc, suggestTitle, type TxtlyDoc } from './document.ts'

export const DB_NAME = 'txtly'
export const DB_VERSION = 2
export const DOCUMENTS_STORE = 'documents'
export const META_STORE = 'meta'
const LEGACY_STORE = 'txtly'

interface MetaRecord {
  key: string
  value: string
}

interface TxtlySchema extends DBSchema {
  documents: {
    key: string
    value: TxtlyDoc
    indexes: { 'by-updated': number }
  }
  meta: {
    key: string
    value: MetaRecord
  }
}

export type MetaKey = 'activeId'

let dbPromise: Promise<IDBPDatabase<TxtlySchema>> | undefined

function hasStore(db: IDBPDatabase<TxtlySchema> | { objectStoreNames: DOMStringList }, name: string): boolean {
  return Array.from(db.objectStoreNames).includes(name)
}

export async function getDb(): Promise<IDBPDatabase<TxtlySchema>> {
  dbPromise ??= openDB<TxtlySchema>(DB_NAME, DB_VERSION, {
    async upgrade(db, oldVersion, _newVersion, transaction) {
      let legacyContent: string | undefined

      if (oldVersion > 0 && oldVersion < 2 && hasStore(db, LEGACY_STORE)) {
        const legacy = transaction.objectStore(LEGACY_STORE as never) as unknown as {
          getAll: () => Promise<unknown[]>
        }
        const rows = await legacy.getAll()
        const first = rows[0] as { txtly?: unknown } | undefined
        if (typeof first?.txtly === 'string' && first.txtly.length > 0) {
          legacyContent = first.txtly
        }
        db.deleteObjectStore(LEGACY_STORE as never)
      }

      if (!db.objectStoreNames.contains(DOCUMENTS_STORE)) {
        const documents = db.createObjectStore(DOCUMENTS_STORE, { keyPath: 'id' })
        documents.createIndex('by-updated', 'updatedAt')
      }
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE, { keyPath: 'key' })
      }

      if (legacyContent) {
        const imported = createDoc({
          title: suggestTitle(legacyContent, 'Imported note'),
          content: legacyContent,
          language: 'javascript',
        })
        await transaction.objectStore(DOCUMENTS_STORE).put(imported)
      }
    },
  })
  return dbPromise
}

export async function listDocs(): Promise<TxtlyDoc[]> {
  const db = await getDb()
  return db.getAll(DOCUMENTS_STORE)
}

export async function getDoc(id: string): Promise<TxtlyDoc | undefined> {
  const db = await getDb()
  return db.get(DOCUMENTS_STORE, id)
}

export async function saveDoc(doc: TxtlyDoc): Promise<void> {
  const db = await getDb()
  await db.put(DOCUMENTS_STORE, doc)
}

export async function deleteDoc(id: string): Promise<void> {
  const db = await getDb()
  await db.delete(DOCUMENTS_STORE, id)
}

export async function getMeta(key: MetaKey): Promise<string | undefined> {
  const db = await getDb()
  const record = await db.get(META_STORE, key)
  return record?.value
}

export async function setMeta(key: MetaKey, value: string): Promise<void> {
  const db = await getDb()
  await db.put(META_STORE, { key, value })
}

export async function closeDb(): Promise<void> {
  if (!dbPromise) return
  const db = await dbPromise
  db.close()
  dbPromise = undefined
}

export async function deleteDatabase(): Promise<void> {
  await closeDb()
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(DB_NAME)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error ?? new Error('Failed to delete database'))
    request.onblocked = () => resolve()
  })
}
