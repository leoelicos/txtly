/** WCAG relative luminance and contrast helpers used by token tests. */

function channel(value: number): number {
  const srgb = value / 255
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4
}

export function parseHex(hex: string): readonly [number, number, number] {
  const raw = hex.startsWith('#') ? hex.slice(1) : hex
  if (raw.length !== 6) {
    throw new Error(`Expected a 6-digit hex colour, got ${hex}`)
  }
  const n = Number.parseInt(raw, 16)
  if (Number.isNaN(n)) {
    throw new Error(`Invalid hex colour: ${hex}`)
  }
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

export function contrastRatio(foreground: string, background: string): number {
  const lighter = Math.max(relativeLuminance(foreground), relativeLuminance(background))
  const darker = Math.min(relativeLuminance(foreground), relativeLuminance(background))
  return (lighter + 0.05) / (darker + 0.05)
}
