import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from 'vite'
import { afterAll, describe, expect, it } from 'vitest'

// GitHub Pages serves a project site under /<repo>/, so the built page must
// reference its files with relative paths or every asset 404s.
describe('production build', () => {
  const outDir = mkdtempSync(join(tmpdir(), 'portfolio-build-'))
  afterAll(() => rmSync(outDir, { recursive: true, force: true }))

  it('references assets with relative paths that exist in the output', async () => {
    await build({ logLevel: 'silent', build: { outDir, emptyOutDir: true } })
    const html = readFileSync(join(outDir, 'index.html'), 'utf8')

    const refs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((m) => m[1])
    expect(refs.length).toBeGreaterThan(0)

    const rooted = refs.filter((r) => r.startsWith('/') && !r.startsWith('//'))
    expect(rooted, 'root-relative paths break under /<repo>/').toEqual([])

    for (const ref of refs.filter((r) => r.startsWith('./'))) {
      expect(existsSync(join(outDir, ref)), `${ref} should exist in the build`).toBe(true)
    }
  }, 60_000)
})
