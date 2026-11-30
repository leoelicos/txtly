import { openDB } from 'idb'
import { createDoc } from './document.ts'
import {
  closeDb,
  DB_NAME,
  deleteDatabase,
  deleteDoc,
  getDoc,
  getMeta,
  listDocs,
  saveDoc,
  setMeta,
} from './storage.ts'

async function seedLegacy(content: string) {
  await deleteDatabase()
  const db = await openDB(DB_NAME, 1, {
    upgrade(database) {
      database.createObjectStore('txtly', { keyPath: 'id', autoIncrement: true })
    },
  })
  await db.put('txtly', { id: 1, txtly: content })
  db.close()
}

afterEach(async () => {
  await deleteDatabase()
})

test('save, list, get and delete documents', async () => {
  const alpha = createDoc({ title: 'Alpha', content: 'aaa' })
  const beta = createDoc({ title: 'Beta', content: 'bbb' })
  await saveDoc(alpha)
  await saveDoc(beta)

  const listed = await listDocs()
  expect(listed).toHaveLength(2)
  expect(listed.map((doc) => doc.title).sort()).toEqual(['Alpha', 'Beta'])

  await expect(getDoc(alpha.id)).resolves.toEqual(alpha)
  await deleteDoc(alpha.id)
  await expect(getDoc(alpha.id)).resolves.toBeUndefined()
  await expect(listDocs()).resolves.toEqual([beta])
})

test('overwriting a document updates its stored content', async () => {
  const doc = createDoc({ title: 'Draft', content: 'v1', updatedAt: 1, createdAt: 1 })
  await saveDoc(doc)
  const next = { ...doc, content: 'v2', updatedAt: 2 }
  await saveDoc(next)
  await expect(getDoc(doc.id)).resolves.toEqual(next)
  await expect(listDocs()).resolves.toHaveLength(1)
})

test('meta stores the active document id', async () => {
  await expect(getMeta('activeId')).resolves.toBeUndefined()
  await setMeta('activeId', 'doc-1')
  await expect(getMeta('activeId')).resolves.toBe('doc-1')
})

test('migrates a v1 txtly store into a document', async () => {
  const legacy = 'const javascript = "supported"\n'
  await seedLegacy(legacy)
  await closeDb()

  const docs = await listDocs()
  expect(docs).toHaveLength(1)
  const imported = docs[0]
  expect(imported?.content).toBe(legacy)
  expect(imported?.language).toBe('javascript')
  expect(imported?.title).toBeTruthy()
})

test('a fresh database starts empty', async () => {
  await expect(listDocs()).resolves.toEqual([])
})
