import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { contrastRatio } from './contrast'

// Read the file directly (tests run from the project root): vitest returns an
// empty string for imported CSS.
const css = readFileSync('src/styles.css', 'utf8')

const token = (name: string): string => {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))
  if (!m) throw new Error(`token --${name} not found in styles.css`)
  return m[1]
}

describe('colour tokens', () => {
  const bg = () => token('bg')

  it('uses the agreed page and ink colours', () => {
    expect(bg().toLowerCase()).toBe('#f7f5f0')
    expect(token('ink').toLowerCase()).toBe('#161616')
  })

  it('body ink and muted text pass AA on the page background', () => {
    expect(contrastRatio(token('ink'), bg())).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(token('muted'), bg())).toBeGreaterThanOrEqual(4.5)
  })

  it('the bright accent passes the large-text/graphic threshold', () => {
    expect(token('accent').toLowerCase()).toBe('#e2431f')
    expect(contrastRatio(token('accent'), bg())).toBeGreaterThanOrEqual(3)
  })

  it('the accent used for small link text passes AA', () => {
    expect(contrastRatio(token('accent-ink'), bg())).toBeGreaterThanOrEqual(4.5)
  })
})
