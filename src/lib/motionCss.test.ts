import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

type Rule = { selector: string; body: string; context: string[] }

/** Flat list of style rules with the at-rules (@media, @supports) each one sits in. */
function rules(css: string, context: string[] = []): Rule[] {
  const out: Rule[] = []
  let i = 0
  while (i < css.length) {
    const open = css.indexOf('{', i)
    if (open === -1) break
    const prelude = css.slice(i, open).trim()
    let depth = 1
    let j = open + 1
    while (j < css.length && depth > 0) {
      if (css[j] === '{') depth++
      else if (css[j] === '}') depth--
      j++
    }
    const inner = css.slice(open + 1, j - 1)
    if (prelude.startsWith('@keyframes')) {
      // not a rule that applies to elements
    } else if (prelude.startsWith('@')) out.push(...rules(inner, [...context, prelude]))
    else out.push({ selector: prelude, body: inner, context })
    i = j
  }
  return out
}

const css = readFileSync('src/styles.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const NO_MOTION_PREFERENCE = '@media (prefers-reduced-motion: no-preference)'

// A starting state that hides or shrinks something is only safe when it is set
// for people who allow motion; otherwise it would stay hidden for everyone else.
describe('new motion', () => {
  it('finds the rules it is meant to check', () => {
    expect(rules(css).length).toBeGreaterThan(50)
  })

  it.each(['.stamp', '.section-title::after', '.build-stamp'])('%s hides or animates only for people who allow motion', (sel) => {
    const own = rules(css).filter((r) => r.selector.split(',').some((s) => s.includes(sel)))
    expect(own.length, `${sel} has styles`).toBeGreaterThan(0)
    for (const r of own) {
      const moves = /animation\s*:|opacity\s*:\s*0\b|clip-path\s*:|scale\(0|width\s*:\s*0(?![.\d])/.test(r.body)
      if (moves) expect(r.context, `${r.selector} { ${r.body.trim()} }`).toContain(NO_MOTION_PREFERENCE)
    }
  })

  it('tilts cards with the individual rotate property so entrance animations cannot cancel it', () => {
    const tilted = rules(css).filter((r) => /\.project-row|\.activity/.test(r.selector) && /\brotate\s*:/.test(r.body))
    expect(tilted.length).toBeGreaterThan(0)
    for (const r of tilted) expect(r.body).not.toMatch(/transform\s*:[^;]*rotate/)
  })

  it('also drops animation delays for people who ask for reduced motion, so nothing waits to appear', () => {
    const reduce = rules(css).filter((r) => r.context.includes('@media (prefers-reduced-motion: reduce)'))
    expect(reduce.some((r) => /animation-delay\s*:\s*0s\s*!important/.test(r.body))).toBe(true)
  })
})
