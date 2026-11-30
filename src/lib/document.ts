export const LANGUAGES = [
  'plaintext',
  'javascript',
  'typescript',
  'json',
  'markdown',
  'html',
  'css',
] as const

export type Language = (typeof LANGUAGES)[number]

export const LANGUAGE_LABELS: Record<Language, string> = {
  plaintext: 'Plain text',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  json: 'JSON',
  markdown: 'Markdown',
  html: 'HTML',
  css: 'CSS',
}

export const LANGUAGE_EXTENSIONS: Record<Language, string> = {
  plaintext: 'txt',
  javascript: 'js',
  typescript: 'ts',
  json: 'json',
  markdown: 'md',
  html: 'html',
  css: 'css',
}

export const LANGUAGE_MIME: Record<Language, string> = {
  plaintext: 'text/plain',
  javascript: 'text/javascript',
  typescript: 'text/typescript',
  json: 'application/json',
  markdown: 'text/markdown',
  html: 'text/html',
  css: 'text/css',
}

const EXTENSION_TO_LANGUAGE: Record<string, Language> = {
  txt: 'plaintext',
  text: 'plaintext',
  md: 'markdown',
  markdown: 'markdown',
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  ts: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  json: 'json',
  html: 'html',
  htm: 'html',
  css: 'css',
}

export const UNTITLED = 'Untitled'
export const BACKUP_KIND = 'txtly-backup' as const
export const BACKUP_VERSION = 1 as const

export interface TxtlyDoc {
  id: string
  title: string
  content: string
  language: Language
  createdAt: number
  updatedAt: number
}

export interface TxtlyBackup {
  kind: typeof BACKUP_KIND
  version: typeof BACKUP_VERSION
  exportedAt: number
  documents: TxtlyDoc[]
}

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value)
}

export function languageFromFilename(name: string): Language {
  const dot = name.lastIndexOf('.')
  if (dot < 0) return 'plaintext'
  const ext = name.slice(dot + 1).toLowerCase()
  return EXTENSION_TO_LANGUAGE[ext] ?? 'plaintext'
}

export function createDoc(partial: Partial<TxtlyDoc> = {}): TxtlyDoc {
  const now = partial.createdAt ?? Date.now()
  return {
    id: partial.id ?? crypto.randomUUID(),
    title: (partial.title ?? UNTITLED).trim() || UNTITLED,
    content: partial.content ?? '',
    language: partial.language ?? 'plaintext',
    createdAt: now,
    updatedAt: partial.updatedAt ?? now,
  }
}

export function touchDoc(doc: TxtlyDoc, changes: Partial<Pick<TxtlyDoc, 'title' | 'content' | 'language'>>, now = Date.now()): TxtlyDoc {
  const title = changes.title !== undefined ? changes.title.trim() || UNTITLED : doc.title
  return {
    ...doc,
    title,
    content: changes.content ?? doc.content,
    language: changes.language ?? doc.language,
    updatedAt: now,
  }
}

export function suggestTitle(content: string, fallback = UNTITLED): string {
  const line = content
    .split(/\r?\n/u)
    .map((entry) => entry.trim())
    .find((entry) => entry.length > 0)
  if (!line) return fallback
  const stripped = line.replace(/^#{1,6}\s+/u, '').replace(/^[-*+]\s+/u, '').replace(/^```.*/u, '').trim()
  const title = (stripped || line).replace(/\s+/gu, ' ').slice(0, 48).trim()
  return title || fallback
}

export function sanitiseFilename(title: string): string {
  const replaced = Array.from(title, (character) => {
    const code = character.codePointAt(0) ?? 0
    if (code < 32 || '<>:"/\\|?*'.includes(character)) return ' '
    return character
  }).join('')
  return replaced.replace(/\s+/gu, ' ').trim()
}

export function filenameFor(doc: TxtlyDoc): string {
  const base = sanitiseFilename(doc.title) || UNTITLED
  return `${base}.${LANGUAGE_EXTENSIONS[doc.language]}`
}

export function sortDocs(docs: readonly TxtlyDoc[]): TxtlyDoc[] {
  return [...docs].sort((a, b) => b.updatedAt - a.updatedAt || a.title.localeCompare(b.title))
}

export function isTxtlyDoc(value: unknown): value is TxtlyDoc {
  if (typeof value !== 'object' || value === null) return false
  const doc = value as Partial<TxtlyDoc>
  return (
    typeof doc.id === 'string' &&
    doc.id.length > 0 &&
    typeof doc.title === 'string' &&
    typeof doc.content === 'string' &&
    isLanguage(doc.language) &&
    typeof doc.createdAt === 'number' &&
    Number.isFinite(doc.createdAt) &&
    typeof doc.updatedAt === 'number' &&
    Number.isFinite(doc.updatedAt)
  )
}

export function isBackup(value: unknown): value is TxtlyBackup {
  if (typeof value !== 'object' || value === null) return false
  const backup = value as Partial<TxtlyBackup>
  return (
    backup.kind === BACKUP_KIND &&
    backup.version === BACKUP_VERSION &&
    typeof backup.exportedAt === 'number' &&
    Array.isArray(backup.documents) &&
    backup.documents.every(isTxtlyDoc)
  )
}

export function createBackup(documents: readonly TxtlyDoc[], exportedAt = Date.now()): TxtlyBackup {
  return {
    kind: BACKUP_KIND,
    version: BACKUP_VERSION,
    exportedAt,
    documents: documents.map((doc) => ({ ...doc })),
  }
}

export interface ImportResult {
  kind: 'backup' | 'file'
  documents: TxtlyDoc[]
}

export function parseImport(raw: string, fileName = 'imported.txt'): ImportResult {
  const trimmed = raw.trim()
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(trimmed)
      if (isBackup(parsed)) {
        return {
          kind: 'backup',
          documents: parsed.documents.map((doc) =>
            createDoc({
              ...doc,
              id: crypto.randomUUID(),
              createdAt: doc.createdAt,
              updatedAt: doc.updatedAt,
            }),
          ),
        }
      }
    } catch {
      // Fall through and import the raw text as a single file.
    }
  }

  const language = languageFromFilename(fileName)
  const titleFromName = fileName.replace(/\.[^.]+$/u, '').trim()
  return {
    kind: 'file',
    documents: [
      createDoc({
        title: titleFromName || suggestTitle(raw),
        content: raw,
        language,
      }),
    ],
  }
}

export const WELCOME_CONTENT = `# Welcome to Txtly

An offline-first text editor. Your notes live in this browser and keep working when the network does not.

## Shortcuts
- Ctrl or Cmd + N — new document
- Ctrl or Cmd + S — save now (Txtly also autosaves as you type)
- Ctrl or Cmd + Shift + E — export this document
- Ctrl or Cmd + / — keyboard shortcuts
- Ctrl or Cmd + B — show or hide the document list

Create as many documents as you like, switch language in the toolbar, and export a full backup at any time. Notes never leave this device.
`

export function createWelcomeDoc(now = Date.now()): TxtlyDoc {
  return createDoc({
    title: 'Welcome to Txtly',
    content: WELCOME_CONTENT,
    language: 'markdown',
    createdAt: now,
    updatedAt: now,
  })
}
