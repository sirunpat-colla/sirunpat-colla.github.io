import { describe, expect, it } from 'vitest'
import { dataEn, dataTh } from '../data'
import type { Lang, SiteData } from '../types'
import { CV_TEXT } from './cv.content'
import { renderCv } from './cv'

const sets: [Lang, SiteData][] = [
  ['en', dataEn],
  ['th', dataTh],
]
const opts = { siteUrl: 'https://sirunpat-colla.github.io' }
const text = (html: string) =>
  new DOMParser().parseFromString(html, 'text/html').body.textContent!.replace(/\s+/g, ' ')

describe.each(sets)('CV (%s)', (lang, data) => {
  const html = renderCv(data, lang, opts)
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const plain = text(html)

  it('is a complete A4 document in the right language', () => {
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true)
    expect(doc.documentElement.lang).toBe(lang)
    expect(html).toMatch(/@page\s*{[^}]*A4/)
  })

  it('has the name as the one h1 and the target role under it', () => {
    const h1 = doc.querySelectorAll('h1')
    expect(h1).toHaveLength(1)
    expect(h1[0].textContent).toBe(data.name)
    expect(plain).toContain(data.openTo)
  })

  it('lists every contact the site lists, as links, plus the portfolio address', () => {
    for (const c of data.contacts) {
      expect(doc.querySelector(`a[href="${c.href}"]`), c.label).not.toBeNull()
    }
    expect(doc.querySelector(`a[href="${opts.siteUrl}"]`)).not.toBeNull()
  })

  it('states the education exactly as the site does', () => {
    for (const s of [data.education.degree, data.education.school, data.education.expected, data.education.gpax]) {
      expect(plain).toContain(s)
    }
  })

  it('lists every project with its team note and bullets, SignLearn first', () => {
    const headings = [...doc.querySelectorAll('[data-project] h3')].map((h) => h.textContent)
    expect(headings).toEqual(data.projects.map((p) => p.name))
    for (const p of data.projects) {
      expect(plain, p.id).toContain(p.teamNote)
      for (const b of CV_TEXT[lang].bullets[p.id]) expect(plain, p.id).toContain(b)
    }
  })

  it('keeps the honest limits of SignLearn on the page', () => {
    const bullets = CV_TEXT[lang].bullets.signlearn.join(' ')
    expect(bullets).toMatch(lang === 'en' ? /Claude Code/ : /Claude Code/)
    expect(bullets).toMatch(lang === 'en' ? /Not deployed/ : /ยังไม่ได้ติดตั้ง/)
    expect(bullets).toMatch(lang === 'en' ? /no penetration test/ : /ยังไม่ได้ทำ penetration test/)
  })

  it('writes each project link from the site data, and nothing else', () => {
    for (const p of data.projects) {
      for (const l of p.links) expect(doc.querySelector(`a[href="${l.href}"]`), l.href).not.toBeNull()
    }
  })

  it('lists every skill by name, grouped with DevOps first', () => {
    for (const s of data.skills) expect(plain, s.id).toContain(s.name)
    const labels = [...doc.querySelectorAll('[data-skill-group] dt')].map((e) => e.textContent)
    expect(labels[0]).toBe('DevOps')
  })

  it('lists every competition with its result and every certificate with issuer and date', () => {
    for (const a of data.activities) {
      expect(plain, a.id).toContain(a.name)
      expect(plain, a.id).toContain(CV_TEXT[lang].activityLines[a.id])
      if (a.result) expect(plain).toContain(a.result)
    }
    for (const c of data.certificates) {
      expect(plain).toContain(c.name)
      expect(plain).toContain(c.issuer)
      expect(plain).toContain(c.date)
    }
  })

  it('only says numbers the site also says', () => {
    const site = JSON.stringify(data)
    const cv = [CV_TEXT[lang].profile, ...Object.values(CV_TEXT[lang].bullets).flat(), ...Object.values(CV_TEXT[lang].activityLines)].join(' ')
    for (const n of cv.match(/\d[\d,.]*\d|\d/g) ?? []) {
      const known = site.includes(n) || ['2026', '3', '2'].includes(n)
      expect(known, `number ${n} is not on the site`).toBe(true)
    }
  })

  it('does not claim things the site does not claim', () => {
    expect(plain).not.toMatch(/\b(production|led|managed|expert|senior)\b/i)
    expect(plain).not.toMatch(/(?<!not )deployed to a real/i)
  })

  it('has no photo and no phone unless they are given', () => {
    expect(doc.querySelector('img')).toBeNull()
    expect(plain).not.toMatch(/\+?\d[\d -]{8,}/)
  })
})

describe('CV options', () => {
  it('adds the photo, with a text alternative, when one is given', () => {
    const html = renderCv(dataEn, 'en', { ...opts, photoSrc: 'data:image/jpeg;base64,AAAA' })
    const img = new DOMParser().parseFromString(html, 'text/html').querySelector('img')!
    expect(img.getAttribute('src')).toBe('data:image/jpeg;base64,AAAA')
    expect(img.getAttribute('alt')).toBe(dataEn.ui.photoAlt)
  })

  it('adds the phone number, as a tel link, when one is given', () => {
    const html = renderCv(dataEn, 'en', { ...opts, phone: '081-234-5678' })
    const a = new DOMParser().parseFromString(html, 'text/html').querySelector('a[href^="tel:"]')!
    expect(a.getAttribute('href')).toBe('tel:0812345678')
    expect(a.textContent).toBe('081-234-5678')
  })

  it('escapes text so a stray character cannot break the page', () => {
    const d = structuredClone({ ...dataEn, ui: undefined }) as unknown as SiteData
    d.ui = dataEn.ui
    d.name = 'A <b>&</b> B'
    const html = renderCv(d, 'en', opts)
    expect(html).not.toContain('<b>&</b>')
    expect(new DOMParser().parseFromString(html, 'text/html').querySelector('h1')!.textContent).toBe('A <b>&</b> B')
  })

  it('refuses a photo address that is not an image data URI or a local path', () => {
    expect(() => renderCv(dataEn, 'en', { ...opts, photoSrc: 'javascript:alert(1)' })).toThrow()
  })
})
