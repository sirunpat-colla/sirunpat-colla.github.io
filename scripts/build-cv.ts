// Builds the CV as a PDF from the same data the website uses.
//   npm run cv                       -> both languages, no photo, no phone
//   npm run cv -- --photo public/images/fin.jpg --phone 081-234-5678 --out ../resume
// Runs under plain Node (type stripping) and prints with the Chromium that Playwright already installed.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { chromium } from '@playwright/test'
import { dataEn } from '../src/data.en.ts'
import { dataTh } from '../src/data.ts'
import { renderCv } from '../src/lib/cv.ts'

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 ? process.argv[i + 1] : undefined
}

const out = arg('out') ?? '../resume'
const phone = arg('phone')
const photoPath = arg('photo')
const MIME: Record<string, string> = { '.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png', '.webp': 'webp' }
const photoSrc = photoPath
  ? `data:image/${MIME[extname(photoPath).toLowerCase()] ?? 'jpeg'};base64,${readFileSync(photoPath).toString('base64')}`
  : undefined

mkdirSync(out, { recursive: true })
const browser = await chromium.launch()
let failed = false
try {
  for (const [lang, data, file] of [
    ['en', dataEn, 'Sirunpat-Boonma-CV-EN.pdf'],
    ['th', dataTh, 'Sirunpat-Boonma-CV-TH.pdf'],
  ] as const) {
    const html = renderCv(data, lang, { siteUrl: 'https://sirunpat-colla.github.io', photoSrc, phone })
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true })
    await page.close()
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length
    writeFileSync(join(out, file), pdf)
    console.log(`${file}: ${pages} page${pages === 1 ? '' : 's'}`)
    if (pages !== 1) failed = true
  }
} finally {
  await browser.close()
}
if (failed) {
  console.error('A CV is longer than one page: shorten the bullets in src/lib/cv.content.ts.')
  process.exit(1)
}
