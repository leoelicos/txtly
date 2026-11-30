import { defaultHighlightStyle, HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import type { Extension } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { tags as t } from '@lezer/highlight'
import type { Theme } from '../lib/theme.ts'

const chromeTheme = EditorView.theme({
  '&': {
    height: '100%',
    fontSize: '15px',
    backgroundColor: 'var(--editor-bg)',
    color: 'var(--text)',
  },
  '.cm-scroller': {
    overflow: 'auto',
    fontFamily: 'var(--font-mono)',
    lineHeight: '1.6',
  },
  '.cm-content': {
    caretColor: 'var(--link)',
    padding: '0.85rem 0',
    minHeight: '100%',
  },
  '.cm-gutters': {
    backgroundColor: 'var(--editor-gutter) !important',
    color: 'var(--text-muted) !important',
    border: 'none',
  },
  '.cm-gutterElement': {
    color: 'var(--text-muted) !important',
  },
  '.cm-activeLine': {
    backgroundColor: 'var(--editor-active-line)',
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'var(--editor-active-line)',
    color: 'var(--text) !important',
  },
  '&.cm-focused .cm-cursor': {
    borderLeftColor: 'var(--link)',
  },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
    backgroundColor: 'var(--editor-selection)',
  },
  '.cm-foldPlaceholder': {
    backgroundColor: 'var(--surface-2)',
    border: 'none',
    color: 'var(--text-muted)',
  },
})

// Colours are checked against the editor, gutter and active-line backgrounds in tokens.test / contrast.
const darkHighlightStyle = HighlightStyle.define([
  { tag: t.comment, color: '#c4b8a4', fontStyle: 'italic' },
  { tag: t.lineComment, color: '#c4b8a4', fontStyle: 'italic' },
  { tag: t.blockComment, color: '#c4b8a4', fontStyle: 'italic' },
  { tag: t.keyword, color: '#ff9aa0' },
  { tag: t.controlKeyword, color: '#ff9aa0' },
  { tag: t.moduleKeyword, color: '#ff9aa0' },
  { tag: t.operatorKeyword, color: '#ff9aa0' },
  { tag: t.definitionKeyword, color: '#ff9aa0' },
  { tag: t.atom, color: '#e8c48a' },
  { tag: t.bool, color: '#e8c48a' },
  { tag: t.literal, color: '#e8c48a' },
  { tag: t.number, color: '#ffae00' },
  { tag: t.string, color: '#c8e6c0' },
  { tag: t.special(t.string), color: '#c8e6c0' },
  { tag: t.character, color: '#c8e6c0' },
  { tag: t.regexp, color: '#c8e6c0' },
  { tag: t.variableName, color: '#f4efe4' },
  { tag: t.definition(t.variableName), color: '#7ec8e8' },
  { tag: t.function(t.variableName), color: '#7ec8e8' },
  { tag: t.propertyName, color: '#7ec8e8' },
  { tag: t.typeName, color: '#e8c48a' },
  { tag: t.className, color: '#e8c48a' },
  { tag: t.namespace, color: '#e8c48a' },
  { tag: t.heading, color: '#ffae00', fontWeight: '700' },
  { tag: t.heading1, color: '#ffae00', fontWeight: '700' },
  { tag: t.heading2, color: '#ffae00', fontWeight: '700' },
  { tag: t.heading3, color: '#ffae00', fontWeight: '700' },
  { tag: t.emphasis, fontStyle: 'italic' },
  { tag: t.strong, fontWeight: '700' },
  { tag: t.link, color: '#7ec8e8', textDecoration: 'underline' },
  { tag: t.url, color: '#7ec8e8' },
  { tag: t.meta, color: '#c4b8a4' },
  { tag: t.processingInstruction, color: '#c4b8a4' },
  { tag: t.punctuation, color: '#f4efe4' },
  { tag: t.operator, color: '#f4efe4' },
  { tag: t.bracket, color: '#f4efe4' },
  { tag: t.angleBracket, color: '#c4b8a4' },
  { tag: t.tagName, color: '#ff9aa0' },
  { tag: t.attributeName, color: '#e8c48a' },
  { tag: t.attributeValue, color: '#c8e6c0' },
  { tag: t.invalid, color: '#ff8a90' },
])

export function editorThemeExtensions(theme: Theme): Extension {
  const highlighting =
    theme === 'dark'
      ? syntaxHighlighting(darkHighlightStyle, { fallback: true })
      : syntaxHighlighting(defaultHighlightStyle, { fallback: true })
  return [highlighting, chromeTheme]
}

export const DARK_SYNTAX_COLORS = [
  '#c4b8a4',
  '#ff9aa0',
  '#e8c48a',
  '#ffae00',
  '#c8e6c0',
  '#f4efe4',
  '#7ec8e8',
  '#ff8a90',
] as const
