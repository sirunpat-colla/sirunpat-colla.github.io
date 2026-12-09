import { describe, expect, it } from 'vitest'
import { contrastRatio } from './contrast'

describe('contrastRatio', () => {
  it('is 21 for black on white', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1)
  })

  it('is 1 for identical colours', () => {
    expect(contrastRatio('#e2431f', '#e2431f')).toBeCloseTo(1, 5)
  })

  it('passes AA for the ink on the page background', () => {
    expect(contrastRatio('#161616', '#f7f5f0')).toBeGreaterThanOrEqual(4.5)
  })
})
