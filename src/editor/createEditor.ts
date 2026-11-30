import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { bracketMatching, foldGutter, foldKeymap, indentOnInput } from '@codemirror/language'
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search'
import { Compartment, EditorState } from '@codemirror/state'
import { drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers, placeholder } from '@codemirror/view'
import type { Language } from '../lib/document.ts'
import type { Theme } from '../lib/theme.ts'
import { languageExtension } from './languages.ts'
import { editorThemeExtensions } from './themes.ts'

const languageConf = new Compartment()
const themeConf = new Compartment()

export interface CreateEditorOptions {
  parent: HTMLElement
  doc: string
  language: Language
  theme: Theme
  onChange: (value: string) => void
}

export interface TxtlyEditor {
  view: EditorView
  setDocument: (value: string) => void
  setLanguage: (language: Language) => void
  setTheme: (theme: Theme) => void
  focus: () => void
  destroy: () => void
}

export function createEditor(options: CreateEditorOptions): TxtlyEditor {
  let applyingExternal = false

  const view = new EditorView({
    parent: options.parent,
    state: EditorState.create({
      doc: options.doc,
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        highlightSelectionMatches(),
        drawSelection(),
        history(),
        foldGutter(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        autocompletion(),
        EditorView.lineWrapping,
        placeholder('Start writing…'),
        keymap.of([
          indentWithTab,
          ...closeBracketsKeymap,
          ...defaultKeymap,
          ...searchKeymap,
          ...historyKeymap,
          ...foldKeymap,
          ...completionKeymap,
        ]),
        languageConf.of(languageExtension(options.language)),
        themeConf.of(editorThemeExtensions(options.theme)),
        EditorView.contentAttributes.of({
          'aria-label': 'Editor',
        }),
        EditorView.updateListener.of((update) => {
          if (applyingExternal || !update.docChanged) return
          options.onChange(update.state.doc.toString())
        }),
      ],
    }),
  })

  return {
    view,
    setDocument(value) {
      if (value === view.state.doc.toString()) return
      applyingExternal = true
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: value },
      })
      applyingExternal = false
    },
    setLanguage(language) {
      view.dispatch({ effects: languageConf.reconfigure(languageExtension(language)) })
    },
    setTheme(theme) {
      view.dispatch({ effects: themeConf.reconfigure(editorThemeExtensions(theme)) })
    },
    focus() {
      view.focus()
    },
    destroy() {
      view.destroy()
    },
  }
}
