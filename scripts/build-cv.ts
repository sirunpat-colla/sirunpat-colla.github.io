// Builds the CVs as PDFs from the same data the website uses: three directions
// (DevOps, Cybersecurity, Software Engineer) in English and Thai.
//   npm run cv                                  -> writes ../resume/<Direction>/*.pdf
//   npm run cv -- --photo public/images/fin.jpg  -> the Thai CVs get the photo (add --photo-all for English too)
//   npm run cv -- --out ../resume
// Phone and address are not on the website, so they come from scripts/cv.private.json
// (git-ignored; copy cv.private.example.json). Runs under plain Node (type stripping)
// and prints with the Chromium that Playwright already installed.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { dataEn } from '../src/data.en.ts'
import { dataTh } from '../src/data.ts'
import { ROLES, ROLE_FOLDER } from '../src/lib/cv.content.ts'
import { renderCv } from '../src/lib/cv.ts'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 ? process.argv[i + 1] : undefined
}

const out = resolve(root, arg('out') ?? '../resume')
const privatePath = join(here, 'cv.private.json')
const priv: { phone?: string; location?: { en?: string; th?: string } } = existsSync(privatePath)
  ? JSON.parse(readFileSync(privatePath, 'utf8'))
  : {}
if (!existsSync(privatePath)) console.warn('No scripts/cv.private.json: the CVs have no phone or address.')

const photoPath = arg('photo')
const MIME: Record<string, string> = { '.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png', '.webp': 'webp' }
const photoSrc = photoPath
  ? `data:image/${MIME[extname(photoPath).toLowerCase()] ?? 'jpeg'};base64,${readFileSync(resolve(root, photoPath)).toString('base64')}`
  : undefined
const photoAll = process.argv.includes('--photo-all')

// Embed the site font so the PDF looks the same on any computer.
const fontDir = join(root, 'node_modules/@fontsource/ibm-plex-sans-thai/files')
const RANGE = {
  thai: 'U+0E01-0E5B,U+200C-200D,U+25CC',
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122,U+2212',
}
const fontCss = [400, 600, 700]
  .flatMap((w) =>
    (['latin', 'thai'] as const).map((s) => {
      const data = readFileSync(join(fontDir, `ibm-plex-sans-thai-${s}-${w}-normal.woff2`)).toString('base64')
      return `@font-face{font-family:"IBM Plex Sans Thai";font-weight:${w};src:url(data:font/woff2;base64,${data}) format("woff2");unicode-range:${RANGE[s]}}`
    }),
  )
  .join('')

const browser = await chromium.launch()
let failed = false
try {
  for (const role of ROLES) {
    const dir = join(out, ROLE_FOLDER[role])
    mkdirSync(dir, { recursive: true })
    for (const [lang, data] of [['en', dataEn], ['th', dataTh]] as const) {
      const html = renderCv(data, lang, role, {
        siteUrl: 'https://sirunpat-colla.github.io',
        phone: priv.phone,
        location: priv.location?.[lang],
        photoSrc: lang === 'th' || photoAll ? photoSrc : undefined,
        fontCss,
      })
      const page = await browser.newPage()
      await page.setContent(html, { waitUntil: 'load' })
      await page.evaluate(() => document.fonts.ready)
      const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true })
      await page.close()
      const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length
      const file = `Sirunpat-Boonma-CV-${ROLE_FOLDER[role]}-${lang.toUpperCase()}.pdf`
      writeFileSync(join(dir, file), pdf)
      console.log(`${ROLE_FOLDER[role]}/${file}: ${pages} page${pages === 1 ? '' : 's'}`)
      if (pages !== 1) failed = true
    }
  }
} finally {
  await browser.close()
}
if (failed) {
  console.error('A CV is longer than one page: shorten the bullets in src/lib/cv.content.ts.')
  process.exit(1)
}
