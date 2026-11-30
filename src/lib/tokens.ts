export interface ThemeTokens {
  bg: string
  surface: string
  text: string
  muted: string
  accent: string
  accentFg: string
  link: string
  danger: string
  focus: string
}

// Keep these in sync with src/styles/tokens.css.
export const LIGHT_TOKENS = {
  bg: '#f7f3ea',
  surface: '#fffdf8',
  text: '#1c1914',
  muted: '#5c564c',
  accent: '#ffae00',
  accentFg: '#161410',
  link: '#8a4b00',
  danger: '#9b1c2c',
  focus: '#0b5f86',
} as const satisfies ThemeTokens

export const DARK_TOKENS = {
  bg: '#161410',
  surface: '#1f1c16',
  text: '#f4efe4',
  muted: '#b7a994',
  accent: '#ffae00',
  accentFg: '#161410',
  link: '#ffae00',
  danger: '#ff8a90',
  focus: '#7ec8e8',
} as const satisfies ThemeTokens
