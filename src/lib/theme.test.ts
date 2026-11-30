import {
  loadThemePreference,
  nextThemePreference,
  resolveTheme,
  saveThemePreference,
  THEME_KEY,
  themeLabel,
} from './theme.ts'

const memory = () => {
  const data = new Map<string, string>()
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value)
    },
  }
}

test('resolveTheme uses the system theme only for the system preference', () => {
  expect(resolveTheme('system', 'dark')).toBe('dark')
  expect(resolveTheme('light', 'dark')).toBe('light')
  expect(resolveTheme('dark', 'light')).toBe('dark')
})

test('loadThemePreference falls back to system for missing or unknown values', () => {
  const storage = memory()
  expect(loadThemePreference(storage)).toBe('system')
  storage.setItem(THEME_KEY, 'nope')
  expect(loadThemePreference(storage)).toBe('system')
  storage.setItem(THEME_KEY, 'dark')
  expect(loadThemePreference(storage)).toBe('dark')
})

test('save and cycle preferences', () => {
  const storage = memory()
  saveThemePreference('light', storage)
  expect(storage.getItem(THEME_KEY)).toBe('light')
  expect(nextThemePreference('system')).toBe('light')
  expect(nextThemePreference('light')).toBe('dark')
  expect(nextThemePreference('dark')).toBe('system')
})

test('themeLabel describes the current preference', () => {
  expect(themeLabel('system', 'dark')).toBe('Theme: system (dark)')
  expect(themeLabel('light', 'light')).toBe('Theme: light')
})
