import { contrastRatio, parseHex } from './contrast.ts'
import { DARK_SYNTAX_COLORS } from '../editor/themes.ts'
import { DARK_TOKENS, LIGHT_TOKENS, type ThemeTokens } from './tokens.ts'

function expectAaPairs(tokens: ThemeTokens) {
  expect(contrastRatio(tokens.text, tokens.bg)).toBeGreaterThanOrEqual(4.5)
  expect(contrastRatio(tokens.text, tokens.surface)).toBeGreaterThanOrEqual(4.5)
  expect(contrastRatio(tokens.muted, tokens.bg)).toBeGreaterThanOrEqual(4.5)
  expect(contrastRatio(tokens.muted, tokens.surface)).toBeGreaterThanOrEqual(4.5)
  expect(contrastRatio(tokens.accentFg, tokens.accent)).toBeGreaterThanOrEqual(4.5)
  expect(contrastRatio(tokens.link, tokens.bg)).toBeGreaterThanOrEqual(4.5)
  expect(contrastRatio(tokens.danger, tokens.bg)).toBeGreaterThanOrEqual(4.5)
  expect(contrastRatio(tokens.focus, tokens.bg)).toBeGreaterThanOrEqual(3)
}

test('parses hex colours', () => {
  expect(parseHex('#ffae00')).toEqual([255, 174, 0])
})

test('light theme UI colours meet WCAG 2.2 AA', () => {
  expectAaPairs(LIGHT_TOKENS)
})

test('dark theme UI colours meet WCAG 2.2 AA', () => {
  expectAaPairs(DARK_TOKENS)
})

test('dark syntax colours meet 4.5:1 on the editor surfaces', () => {
  const backgrounds = [DARK_TOKENS.bg, DARK_TOKENS.surface, '#1a1710', '#2c220f']
  for (const color of DARK_SYNTAX_COLORS) {
    for (const background of backgrounds) {
      expect(contrastRatio(color, background), `${color} on ${background}`).toBeGreaterThanOrEqual(4.5)
    }
  }
})
