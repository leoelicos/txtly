import { countText, formatCounts } from './counts.ts'

test('countText handles empty input', () => {
  expect(countText('')).toEqual({ characters: 0, words: 0, lines: 0 })
})

test('countText counts words, characters and lines', () => {
  expect(countText('hello world')).toEqual({ characters: 11, words: 2, lines: 1 })
  expect(countText('one\n\ntwo  three')).toEqual({ characters: 15, words: 3, lines: 3 })
})

test('formatCounts uses singular and plural labels', () => {
  expect(formatCounts({ words: 1, characters: 1, lines: 1 })).toBe('1 word · 1 character')
  expect(formatCounts({ words: 2, characters: 10, lines: 1 })).toBe('2 words · 10 characters')
})
