import { execSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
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

    // The footer stamp is filled in at build time from git, not typed by hand.
    const commit = execSync('git rev-parse --short HEAD').toString().trim()
    const scripts = readdirSync(join(outDir, 'assets')).filter((f) => f.endsWith('.js'))
    const bundle = scripts.map((f) => readFileSync(join(outDir, 'assets', f), 'utf8')).join('\n')
    expect(bundle, 'built bundle should carry the commit it was built from').toContain(commit)
  }, 60_000)
})
