import { formatShortcut, matchesShortcut, shortcutByEvent, type KeyEventLike } from './shortcuts.ts'

function event(partial: Partial<KeyEventLike> & { key: string }): KeyEventLike {
  return {
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    ...partial,
  }
}

test('matches Command+S on mac and Control+S elsewhere', () => {
  const save = { id: 'save', label: 'Save now', key: 's', metaOrCtrl: true }
  expect(matchesShortcut(event({ key: 's', metaKey: true }), save, true)).toBe(true)
  expect(matchesShortcut(event({ key: 's', ctrlKey: true }), save, false)).toBe(true)
  expect(matchesShortcut(event({ key: 's', ctrlKey: true }), save, true)).toBe(false)
  expect(matchesShortcut(event({ key: 's' }), save, false)).toBe(false)
})

test('shift is required when the shortcut says so', () => {
  const found = shortcutByEvent(event({ key: 'e', ctrlKey: true, shiftKey: true }), false)
  expect(found?.id).toBe('export')
  expect(shortcutByEvent(event({ key: 'e', ctrlKey: true }), false)).toBeUndefined()
})

test('formatShortcut uses platform glyphs', () => {
  const help = { id: 'help', label: 'Keyboard shortcuts', key: '/', metaOrCtrl: true }
  expect(formatShortcut(help, true)).toBe('⌘/')
  expect(formatShortcut(help, false)).toBe('Ctrl+/')
  const exp = { id: 'export', label: 'Export', key: 'e', metaOrCtrl: true, shift: true }
  expect(formatShortcut(exp, false)).toBe('Ctrl+Shift+E')
})
