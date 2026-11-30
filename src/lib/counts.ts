export interface TextCounts {
  characters: number
  words: number
  lines: number
}

export function countText(content: string): TextCounts {
  const trimmed = content.trim()
  return {
    characters: content.length,
    words: trimmed ? trimmed.split(/\s+/u).length : 0,
    lines: content.length === 0 ? 0 : content.split(/\r\n|\n|\r/u).length,
  }
}

export function formatCounts(counts: TextCounts): string {
  const wordLabel = counts.words === 1 ? 'word' : 'words'
  const charLabel = counts.characters === 1 ? 'character' : 'characters'
  return `${counts.words} ${wordLabel} · ${counts.characters} ${charLabel}`
}
