// Saves a PNG of the CV so layout can be checked by eye: node scripts/preview-cv.ts <en|th> <out.png>
import { chromium } from '@playwright/test'
import { dataEn } from '../src/data.en.ts'
import { dataTh } from '../src/data.ts'
import { renderCv } from '../src/lib/cv.ts'

const lang = process.argv[2] === 'th' ? 'th' : 'en'
const out = process.argv[3] ?? 'cv-preview.png'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 700, height: 1000 }, deviceScaleFactor: 1.5 })
await page.setContent(renderCv(lang === 'th' ? dataTh : dataEn, lang, { siteUrl: 'https://sirunpat-colla.github.io' }))
await page.emulateMedia({ media: 'print' })
await page.screenshot({ path: out, fullPage: true })
await browser.close()
