import {
  BACKUP_KIND,
  createBackup,
  createDoc,
  createWelcomeDoc,
  filenameFor,
  sanitiseFilename,
  isBackup,
  languageFromFilename,
  parseImport,
  sortDocs,
  suggestTitle,
  touchDoc,
  UNTITLED,
} from './document.ts'

test('createDoc fills defaults and keeps provided fields', () => {
  const doc = createDoc({ title: '  Notes  ', content: 'hello', language: 'markdown' })
  expect(doc.id).toMatch(/^[0-9a-f-]{36}$/u)
  expect(doc.title).toBe('Notes')
  expect(doc.content).toBe('hello')
  expect(doc.language).toBe('markdown')
  expect(doc.updatedAt).toBe(doc.createdAt)
})

test('createDoc falls back to Untitled when the title is blank', () => {
  expect(createDoc({ title: '   ' }).title).toBe(UNTITLED)
})

test('touchDoc updates fields and bumps updatedAt', () => {
  const doc = createDoc({ title: 'Old', content: 'a', createdAt: 10, updatedAt: 10 })
  const next = touchDoc(doc, { content: 'b', language: 'javascript' }, 50)
  expect(next.content).toBe('b')
  expect(next.language).toBe('javascript')
  expect(next.title).toBe('Old')
  expect(next.updatedAt).toBe(50)
  expect(next.createdAt).toBe(10)
  expect(next.id).toBe(doc.id)
})

test('suggestTitle uses the first meaningful line and strips markdown', () => {
  expect(suggestTitle('')).toBe(UNTITLED)
  expect(suggestTitle('\n  \n# Shopping list\n- milk')).toBe('Shopping list')
  expect(suggestTitle('A'.repeat(80)).length).toBe(48)
})

test('filenameFor sanitises reserved characters and uses the language extension', () => {
  const doc = createDoc({ title: 'inv<alid>:name', language: 'javascript' })
  expect(filenameFor(doc)).toBe('inv alid name.js')
})

test('sanitiseFilename strips reserved and control characters', () => {
  expect(sanitiseFilename('ok')).toBe('ok')
  expect(sanitiseFilename('inv<alid>:name')).toBe('inv alid name')
  expect(sanitiseFilename('bad\u0001name')).toBe('bad name')
})

test('languageFromFilename maps common extensions', () => {
  expect(languageFromFilename('notes.md')).toBe('markdown')
  expect(languageFromFilename('app.mts')).toBe('typescript')
  expect(languageFromFilename('README')).toBe('plaintext')
})

test('sortDocs orders by most recently updated', () => {
  const older = createDoc({ title: 'A', createdAt: 1, updatedAt: 1 })
  const newer = createDoc({ title: 'B', createdAt: 1, updatedAt: 9 })
  expect(sortDocs([older, newer]).map((doc) => doc.title)).toEqual(['B', 'A'])
})

test('createBackup and parseImport round-trip documents with new ids', () => {
  const original = createDoc({ title: 'Keep', content: 'secret recipe', language: 'plaintext' })
  const backup = createBackup([original], 123)
  expect(isBackup(backup)).toBe(true)
  expect(backup.kind).toBe(BACKUP_KIND)
  const imported = parseImport(JSON.stringify(backup))
  expect(imported.kind).toBe('backup')
  expect(imported.documents).toHaveLength(1)
  const doc = imported.documents[0]
  expect(doc).toBeDefined()
  if (!doc) throw new Error('expected a document')
  expect(doc.id).not.toBe(original.id)
  expect(doc.title).toBe('Keep')
  expect(doc.content).toBe('secret recipe')
})

test('parseImport treats a plain file as a single document', () => {
  const imported = parseImport('console.log(1)', 'hello.ts')
  expect(imported.kind).toBe('file')
  expect(imported.documents[0]?.language).toBe('typescript')
  expect(imported.documents[0]?.title).toBe('hello')
  expect(imported.documents[0]?.content).toBe('console.log(1)')
})

test('parseImport falls back to raw text when JSON is not a backup', () => {
  const imported = parseImport('{"hello":1}', 'data.json')
  expect(imported.kind).toBe('file')
  expect(imported.documents[0]?.language).toBe('json')
})

test('createWelcomeDoc is markdown with a useful title', () => {
  const welcome = createWelcomeDoc(42)
  expect(welcome.language).toBe('markdown')
  expect(welcome.title).toBe('Welcome to Txtly')
  expect(welcome.content).toContain('offline-first')
  expect(welcome.createdAt).toBe(42)
})
