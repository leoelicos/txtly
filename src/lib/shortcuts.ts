export interface Shortcut {
  id: string
  label: string
  // Letters are stored in lowercase. metaOrCtrl is Command on macOS and Control elsewhere.
  key: string
  shift?: boolean
  metaOrCtrl?: boolean
}

export const SHORTCUTS: Shortcut[] = [
  { id: 'new', label: 'New document', key: 'n', metaOrCtrl: true },
  { id: 'save', label: 'Save now', key: 's', metaOrCtrl: true },
  { id: 'export', label: 'Export this document', key: 'e', metaOrCtrl: true, shift: true },
  { id: 'import', label: 'Import a file', key: 'o', metaOrCtrl: true },
  { id: 'sidebar', label: 'Toggle document list', key: 'b', metaOrCtrl: true },
  { id: 'help', label: 'Keyboard shortcuts', key: '/', metaOrCtrl: true },
  { id: 'theme', label: 'Switch theme', key: 'd', metaOrCtrl: true, shift: true },
]

export interface KeyEventLike {
  key: string
  metaKey: boolean
  ctrlKey: boolean
  shiftKey: boolean
  altKey: boolean
}

export function isMacPlatform(platform = navigator.platform): boolean {
  return /mac|iphone|ipad|ipod/i.test(platform)
}

export function modifierGlyph(isMac = isMacPlatform()): string {
  return isMac ? '⌘' : 'Ctrl'
}

export function formatShortcut(shortcut: Shortcut, isMac = isMacPlatform()): string {
  const parts: string[] = []
  if (shortcut.metaOrCtrl) parts.push(modifierGlyph(isMac))
  if (shortcut.shift) parts.push(isMac ? '⇧' : 'Shift')
  const key = shortcut.key === '/' ? '/' : shortcut.key.toUpperCase()
  parts.push(key)
  return parts.join(isMac ? '' : '+')
}

export function matchesShortcut(event: KeyEventLike, shortcut: Shortcut, isMac = isMacPlatform()): boolean {
  if (event.altKey) return false
  if (event.key.toLowerCase() !== shortcut.key.toLowerCase()) return false
  if (Boolean(shortcut.shift) !== event.shiftKey) return false
  if (shortcut.metaOrCtrl) {
    return isMac ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey
  }
  return !event.metaKey && !event.ctrlKey
}

export function shortcutByEvent(event: KeyEventLike, isMac = isMacPlatform()): Shortcut | undefined {
  return SHORTCUTS.find((shortcut) => matchesShortcut(event, shortcut, isMac))
}
