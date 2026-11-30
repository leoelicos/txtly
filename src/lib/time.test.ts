import { formatUpdated } from './time.ts'

test('formatUpdated uses relative labels then a date', () => {
  const now = 1_700_000_000_000
  expect(formatUpdated(now - 10_000, now)).toBe('Just now')
  expect(formatUpdated(now - 60_000, now)).toBe('1 min ago')
  expect(formatUpdated(now - 5 * 60_000, now)).toBe('5 min ago')
  expect(formatUpdated(now - 3600_000, now)).toBe('1 hour ago')
  expect(formatUpdated(now - 3 * 3600_000, now)).toBe('3 hours ago')
  expect(formatUpdated(now - 2 * 86400_000, now)).toMatch(/[A-Za-z]{3} \d+/)
})
