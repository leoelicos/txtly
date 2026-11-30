import { createEditor, type TxtlyEditor } from './editor/createEditor.ts'
import { countText, formatCounts } from './lib/counts.ts'
import {
  createBackup,
  createDoc,
  createWelcomeDoc,
  filenameFor,
  LANGUAGES,
  LANGUAGE_LABELS,
  LANGUAGE_MIME,
  parseImport,
  sortDocs,
  suggestTitle,
  touchDoc,
  type Language,
  type TxtlyDoc,
} from './lib/document.ts'
import { formatShortcut, isMacPlatform, shortcutByEvent, SHORTCUTS } from './lib/shortcuts.ts'
import {
  deleteDoc as removeStoredDoc,
  getMeta,
  listDocs,
  saveDoc,
  setMeta,
} from './lib/storage.ts'
import {
  applyTheme,
  loadThemePreference,
  nextThemePreference,
  resolveTheme,
  saveThemePreference,
  themeLabel,
  type Theme,
  type ThemePreference,
} from './lib/theme.ts'
import { formatUpdated } from './lib/time.ts'

const SAVE_DELAY_MS = 400

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
}
const MQ = window.matchMedia('(max-width: 720px)')

function required<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id)
  if (!node) throw new Error(`Missing #${id}`)
  return node as T
}

function download(filename: string, body: string, mime: string) {
  const blob = new Blob([body], { type: mime })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.rel = 'noopener'
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function announce(message: string) {
  required('announcer').textContent = message
}

export async function mountApp(): Promise<void> {
  const sidebar = required<HTMLElement>('sidebar')
  const sidebarToggle = required<HTMLButtonElement>('sidebar-toggle')
  const sidebarClose = required<HTMLButtonElement>('sidebar-close')
  const backdrop = required<HTMLButtonElement>('backdrop')
  const documentList = required<HTMLUListElement>('document-list')
  const newButton = required<HTMLButtonElement>('new-document')
  const titleInput = required<HTMLInputElement>('document-title')
  const languageSelect = required<HTMLSelectElement>('document-language')
  const exportButton = required<HTMLButtonElement>('export-document')
  const backupButton = required<HTMLButtonElement>('export-backup')
  const importButton = required<HTMLButtonElement>('import-document')
  const importFile = required<HTMLInputElement>('import-file')
  const editorHost = required<HTMLElement>('editor')
  const saveState = required<HTMLElement>('save-state')
  const counts = required<HTMLElement>('counts')
  const network = required<HTMLElement>('network')
  const installButton = required<HTMLButtonElement>('install')
  const themeToggle = required<HTMLButtonElement>('theme-toggle')
  const helpButton = required<HTMLButtonElement>('help')
  const shortcutsDialog = required<HTMLDialogElement>('shortcuts-dialog')
  const shortcutsBody = required<HTMLElement>('shortcuts-body')
  const shortcutsClose = required<HTMLButtonElement>('shortcuts-close')
  const confirmDialog = required<HTMLDialogElement>('confirm-dialog')
  const confirmTitle = required<HTMLElement>('confirm-title')
  const confirmMessage = required<HTMLElement>('confirm-message')
  const confirmCancel = required<HTMLButtonElement>('confirm-cancel')
  const confirmAccept = required<HTMLButtonElement>('confirm-accept')

  let docs: TxtlyDoc[] = []
  let activeId = ''
  let editor: TxtlyEditor | undefined
  let saveTimer = 0
  let persistError = false
  let themePref: ThemePreference = loadThemePreference()
  let resolvedTheme: Theme = resolveTheme(themePref, matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  let deferredInstall: InstallPromptEvent | undefined
  let pendingDeleteId: string | undefined
  const isMac = isMacPlatform()

  const isNarrow = () => MQ.matches

  function setSidebarOpen(open: boolean) {
    const narrow = isNarrow()
    sidebar.classList.toggle('open', open && narrow)
    sidebarToggle.setAttribute('aria-expanded', String(open && narrow))
    sidebarToggle.setAttribute('aria-label', open && narrow ? 'Close document list' : 'Open document list')
    backdrop.hidden = !(open && narrow)
    sidebarClose.hidden = !(narrow && open)
    if (narrow) {
      sidebar.toggleAttribute('inert', !open)
    } else {
      sidebar.removeAttribute('inert')
      sidebar.classList.remove('open')
      backdrop.hidden = true
    }
  }

  function activeDoc(): TxtlyDoc {
    const found = docs.find((doc) => doc.id === activeId)
    if (!found) throw new Error('No active document')
    return found
  }

  function setSaveState(state: 'saved' | 'saving' | 'error', label?: string) {
    saveState.dataset.state = state
    saveState.textContent = label ?? (state === 'saved' ? 'Saved' : state === 'saving' ? 'Saving…' : 'Save failed')
  }

  function refreshCounts(content: string) {
    counts.textContent = formatCounts(countText(content))
  }

  function renderList() {
    documentList.replaceChildren()
    for (const doc of sortDocs(docs)) {
      const item = document.createElement('li')
      item.className = 'doc-row'

      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'doc-item'
      button.dataset.id = doc.id
      if (doc.id === activeId) button.setAttribute('aria-current', 'page')

      const title = document.createElement('span')
      title.className = 'doc-item-title'
      title.textContent = doc.title

      const meta = document.createElement('span')
      meta.className = 'doc-item-meta'
      meta.textContent = `${LANGUAGE_LABELS[doc.language]} · ${formatUpdated(doc.updatedAt)}`

      const remove = document.createElement('button')
      remove.type = 'button'
      remove.className = 'icon-only ghost doc-item-delete'
      remove.setAttribute('aria-label', `Delete ${doc.title}`)
      remove.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 7h14M10 11v6M14 11v6M8 7l1-2h6l1 2m-8 0 1 12h6l1-12" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      remove.addEventListener('click', () => {
        void requestDelete(doc.id)
      })

      button.append(title, meta)
      button.addEventListener('click', () => {
        void selectDoc(doc.id)
        if (isNarrow()) setSidebarOpen(false)
      })
      item.append(button, remove)
      documentList.append(item)
    }
  }

  function fillLanguages() {
    languageSelect.replaceChildren()
    for (const language of LANGUAGES) {
      const option = document.createElement('option')
      option.value = language
      option.textContent = LANGUAGE_LABELS[language]
      languageSelect.append(option)
    }
  }

  function paintChrome() {
    const doc = activeDoc()
    if (document.activeElement !== titleInput) titleInput.value = doc.title
    languageSelect.value = doc.language
    refreshCounts(doc.content)
    renderList()
  }

  async function persist(doc: TxtlyDoc) {
    setSaveState('saving')
    try {
      await saveDoc(doc)
      persistError = false
      setSaveState('saved')
    } catch (error) {
      persistError = true
      setSaveState('error')
      console.error(error)
    }
  }

  function queueSave() {
    window.clearTimeout(saveTimer)
    setSaveState('saving')
    saveTimer = window.setTimeout(() => {
      void persist(activeDoc())
    }, SAVE_DELAY_MS)
  }

  async function flushSave() {
    window.clearTimeout(saveTimer)
    if (docs.length === 0) return
    await persist(activeDoc())
  }

  async function selectDoc(id: string, contentOverride?: string) {
    await flushSave()
    const doc = docs.find((entry) => entry.id === id)
    if (!doc) return
    activeId = id
    await setMeta('activeId', id)
    editor?.setLanguage(doc.language)
    editor?.setDocument(contentOverride ?? doc.content)
    paintChrome()
    editor?.focus()
  }

  async function createAndOpen(partial: Partial<TxtlyDoc> = {}) {
    await flushSave()
    const doc = createDoc(partial)
    docs = [...docs, doc]
    await saveDoc(doc)
    await selectDoc(doc.id)
    if (isNarrow()) setSidebarOpen(false)
    titleInput.focus()
    titleInput.select()
    announce(`Created ${doc.title}`)
  }

  async function requestDelete(id: string) {
    const doc = docs.find((entry) => entry.id === id)
    if (!doc) return
    pendingDeleteId = id
    confirmTitle.textContent = `Delete “${doc.title}”?`
    confirmMessage.textContent = 'This cannot be undone. The document is only stored in this browser.'
    confirmDialog.showModal()
    confirmAccept.focus()
  }

  async function confirmDelete() {
    const id = pendingDeleteId
    pendingDeleteId = undefined
    confirmDialog.close()
    if (!id) return
    await flushSave()
    const remaining = docs.filter((doc) => doc.id !== id)
    await removeStoredDoc(id)
    if (remaining.length === 0) {
      const blank = createDoc()
      docs = [blank]
      await saveDoc(blank)
      await selectDoc(blank.id)
      announce('Document deleted. Started a new untitled document.')
      return
    }
    docs = remaining
    const next = sortDocs(remaining)[0]
    if (!next) return
    if (activeId === id) {
      await selectDoc(next.id)
    } else {
      renderList()
    }
    announce('Document deleted')
  }

  function renderShortcuts() {
    shortcutsBody.replaceChildren()
    for (const shortcut of SHORTCUTS) {
      const row = document.createElement('tr')
      const action = document.createElement('td')
      action.textContent = shortcut.label
      const keys = document.createElement('td')
      const kbd = document.createElement('kbd')
      kbd.textContent = formatShortcut(shortcut, isMac)
      keys.append(kbd)
      row.append(action, keys)
      shortcutsBody.append(row)
    }
  }

  function syncTheme() {
    resolvedTheme = resolveTheme(
      themePref,
      window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    )
    applyTheme(resolvedTheme)
    themeToggle.setAttribute('aria-label', `${themeLabel(themePref, resolvedTheme)}. Switch theme`)
    editor?.setTheme(resolvedTheme)
  }

  function cycleTheme() {
    themePref = nextThemePreference(themePref)
    saveThemePreference(themePref)
    syncTheme()
    announce(`Theme set to ${themePref === 'system' ? `system (${resolvedTheme})` : themePref}`)
  }

  function updateNetwork() {
    const online = navigator.onLine
    network.dataset.state = online ? 'online' : 'offline'
    network.textContent = online ? 'Online' : 'Offline — notes stay on this device'
  }

  async function exportCurrent() {
    await flushSave()
    const doc = activeDoc()
    download(filenameFor(doc), doc.content, LANGUAGE_MIME[doc.language])
    announce(`Exported ${filenameFor(doc)}`)
  }

  async function exportAll() {
    await flushSave()
    const backup = createBackup(docs)
    download('txtly-backup.json', JSON.stringify(backup, null, 2), 'application/json')
    announce(`Exported ${docs.length} documents`)
  }

  async function importFromFile(file: File) {
    const raw = await file.text()
    const result = parseImport(raw, file.name)
    await flushSave()
    for (const doc of result.documents) {
      docs = [...docs, doc]
      await saveDoc(doc)
    }
    const last = result.documents.at(-1)
    if (last) await selectDoc(last.id)
    announce(
      result.kind === 'backup'
        ? `Imported ${result.documents.length} documents from a Txtly backup`
        : `Imported ${file.name}`,
    )
  }

  // Language options and shortcuts stay static after first render.
  fillLanguages()
  renderShortcuts()
  syncTheme()
  updateNetwork()
  setSidebarOpen(false)

  const existing = await listDocs()
  if (existing.length === 0) {
    const welcome = createWelcomeDoc()
    await saveDoc(welcome)
    docs = [welcome]
    activeId = welcome.id
    await setMeta('activeId', welcome.id)
  } else {
    docs = existing
    const stored = await getMeta('activeId')
    activeId = stored && existing.some((doc) => doc.id === stored) ? stored : (sortDocs(existing)[0]?.id ?? '')
    if (activeId) await setMeta('activeId', activeId)
  }

  const initial = activeDoc()
  editor = createEditor({
    parent: editorHost,
    doc: initial.content,
    language: initial.language,
    theme: resolvedTheme,
    onChange(value) {
      const current = activeDoc()
      const nextTitle = current.title === 'Untitled' ? suggestTitle(value) : current.title
      const next = touchDoc(current, { content: value, title: nextTitle })
      docs = docs.map((doc) => (doc.id === next.id ? next : doc))
      if (document.activeElement !== titleInput && titleInput.value !== next.title) {
        titleInput.value = next.title
      }
      refreshCounts(value)
      renderList()
      queueSave()
    },
  })
  paintChrome()

  newButton.addEventListener('click', () => {
    void createAndOpen()
  })

  titleInput.addEventListener('input', () => {
    const next = touchDoc(activeDoc(), { title: titleInput.value })
    docs = docs.map((doc) => (doc.id === next.id ? next : doc))
    renderList()
    queueSave()
  })

  titleInput.addEventListener('blur', () => {
    const next = touchDoc(activeDoc(), { title: titleInput.value })
    titleInput.value = next.title
    docs = docs.map((doc) => (doc.id === next.id ? next : doc))
    void persist(next)
  })

  languageSelect.addEventListener('change', () => {
    const language = languageSelect.value as Language
    const next = touchDoc(activeDoc(), { language })
    docs = docs.map((doc) => (doc.id === next.id ? next : doc))
    editor?.setLanguage(language)
    renderList()
    void persist(next)
  })

  exportButton.addEventListener('click', () => {
    void exportCurrent()
  })
  backupButton.addEventListener('click', () => {
    void exportAll()
  })
  importButton.addEventListener('click', () => importFile.click())
  importFile.addEventListener('change', () => {
    const file = importFile.files?.[0]
    importFile.value = ''
    if (file) void importFromFile(file)
  })

  sidebarToggle.addEventListener('click', () => {
    const open = sidebarToggle.getAttribute('aria-expanded') !== 'true'
    setSidebarOpen(open)
    if (open) newButton.focus()
  })
  sidebarClose.addEventListener('click', () => setSidebarOpen(false))
  backdrop.addEventListener('click', () => setSidebarOpen(false))
  MQ.addEventListener('change', () => setSidebarOpen(false))

  helpButton.addEventListener('click', () => {
    shortcutsDialog.showModal()
    shortcutsClose.focus()
  })
  shortcutsClose.addEventListener('click', () => shortcutsDialog.close())

  confirmCancel.addEventListener('click', () => {
    pendingDeleteId = undefined
    confirmDialog.close()
  })
  confirmAccept.addEventListener('click', () => {
    void confirmDelete()
  })

  themeToggle.addEventListener('click', cycleTheme)
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncTheme)

  window.addEventListener('online', updateNetwork)
  window.addEventListener('offline', updateNetwork)

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredInstall = event as InstallPromptEvent
    installButton.hidden = false
  })
  installButton.addEventListener('click', async () => {
    if (!deferredInstall) return
    await deferredInstall.prompt()
    deferredInstall = undefined
    installButton.hidden = true
    announce('Install prompt opened')
  })
  window.addEventListener('appinstalled', () => {
    deferredInstall = undefined
    installButton.hidden = true
    announce('Txtly is installed')
  })

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (confirmDialog.open || shortcutsDialog.open) return
      if (isNarrow() && sidebar.classList.contains('open')) {
        event.preventDefault()
        setSidebarOpen(false)
      }
      return
    }

    const shortcut = shortcutByEvent(event, isMac)
    if (!shortcut) return
    if (confirmDialog.open || shortcutsDialog.open) {
      if (shortcut.id !== 'help') return
    }

    event.preventDefault()
    switch (shortcut.id) {
      case 'new':
        void createAndOpen()
        break
      case 'save':
        void flushSave().then(() => announce('Saved'))
        break
      case 'export':
        void exportCurrent()
        break
      case 'import':
        importFile.click()
        break
      case 'sidebar':
        setSidebarOpen(sidebarToggle.getAttribute('aria-expanded') !== 'true')
        break
      case 'help':
        if (shortcutsDialog.open) shortcutsDialog.close()
        else {
          shortcutsDialog.showModal()
          shortcutsClose.focus()
        }
        break
      case 'theme':
        cycleTheme()
        break
    }
  })

  document.querySelector('.skip-link')?.addEventListener('click', (event) => {
    event.preventDefault()
    editor?.focus()
  })

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void flushSave()
  })
  window.addEventListener('beforeunload', () => {
    if (persistError) return
    void flushSave()
  })
}

