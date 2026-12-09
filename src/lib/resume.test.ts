import { describe, expect, it } from 'vitest'
import { dataEn, dataTh } from '../data'
import type { Lang, SiteData } from '../types'
import { CV_TEXT } from './cv.content'
import { GROUP_ORDER } from './groups'
import { renderResume } from './resume'

const sets: [Lang, SiteData][] = [
  ['en', dataEn],
  ['th', dataTh],
]
const opts = { siteUrl: 'https://sirunpat-colla.github.io', photoSrc: 'data:image/jpeg;base64,AAAA' }
const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html')
const flat = (el: Element | null) => (el?.textContent ?? '').replace(/\s+/g, ' ')

const lum = (h: string) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe.each(sets)('Resume (%s)', (lang, data) => {
  const t = CV_TEXT[lang]
  const html = renderResume(data, lang, opts)
  const doc = parse(html)
  const side = doc.querySelector('aside')!
  const main = doc.querySelector('main')!

  it('is a complete A4 document in the right language', () => {
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true)
    expect(doc.documentElement.lang).toBe(lang)
    expect(html).toMatch(/@page\s*{[^}]*A4/)
  })

  it('has the name as the one h1, the site role under it, and the portrait with alt text in the sidebar', () => {
    expect(doc.querySelectorAll('h1')).toHaveLength(1)
    expect(main.querySelector('h1')!.textContent).toBe(data.name)
    expect(main.querySelector('.role')!.textContent).toContain(data.role)
    const img = side.querySelector('img')!
    expect(img.getAttribute('alt')).toBe(data.ui.photoAlt)
  })

  it('is neutral: it names both targets and is not one of the role CVs', () => {
    const profile = flat(main.querySelector('[data-section="profile"]'))
    expect(profile).toContain('DevOps')
    expect(profile).toContain('Cyber Security')
    expect(profile).not.toMatch(/Software Engineering|วิศวกรรมซอฟต์แวร์/)
    expect(profile).toContain('5,000')
  })

  it('puts contact, skills and education in the sidebar, and profile, projects, competitions and certificates in the main column', () => {
    const inSide = [...side.querySelectorAll('[data-section]')].map((s) => s.getAttribute('data-section'))
    const inMain = [...main.querySelectorAll('[data-section]')].map((s) => s.getAttribute('data-section'))
    expect(inSide).toEqual(['contact', 'skills', 'education'])
    expect(inMain).toEqual(['profile', 'projects', 'activities', 'certificates'])
  })

  it('lists every contact the site lists, as links, plus the portfolio address', () => {
    for (const c of data.contacts) expect(side.querySelector(`a[href="${c.href}"]`), c.label).not.toBeNull()
    expect(side.querySelector(`a[href="${opts.siteUrl}"]`)).not.toBeNull()
  })

  it('shows every project, with its team note, links and all its bullets', () => {
    const names = [...main.querySelectorAll('[data-project] h3')].map((h) => h.textContent)
    expect(names).toEqual(data.projects.map((p) => t.projectNames[p.id] ?? p.name))
    for (const p of data.projects) {
      expect(flat(main), p.id).toContain(p.teamNote)
      for (const b of t.bullets[p.id]) expect(flat(main), p.id).toContain(b)
      for (const l of p.links) expect(main.querySelector(`a[href="${l.href}"]`), l.href).not.toBeNull()
    }
  })

  it('keeps the honest limits of SignLearn on the page', () => {
    const b = t.bullets.signlearn.join(' ')
    expect(flat(main)).toContain(t.bullets.signlearn.find((x) => x.includes('Claude Code'))!)
    expect(b).toMatch(lang === 'en' ? /Not deployed/ : /ยังไม่ได้ติดตั้ง/)
    expect(b).toMatch(lang === 'en' ? /no penetration test/ : /ยังไม่ได้ทำ penetration test/)
  })

  it('lists every skill of the site, grouped, with DevOps first', () => {
    const rows = [...side.querySelectorAll('[data-skill-row]')]
    const labels = rows.map((r) => r.querySelector('dt')!.textContent)
    expect(labels[0]).toBe('DevOps')
    expect(labels).toHaveLength(GROUP_ORDER.filter((g) => data.skills.some((s) => s.group === g)).length)
    for (const s of data.skills) expect(flat(side.querySelector('[data-section="skills"]')), s.id).toContain(s.name)
  })

  it('states the education exactly as the site does', () => {
    const e = flat(side.querySelector('[data-section="education"]'))
    for (const s of [data.education.degree, data.education.school, data.education.expected, data.education.gpax]) expect(e).toContain(s)
  })

  it('lists every competition with its result and every certificate with issuer and date', () => {
    for (const a of data.activities) {
      const m = flat(main.querySelector('[data-section="activities"]'))
      expect(m).toContain(a.name)
      expect(m).toContain(t.activityLines[a.id])
      if (a.result) expect(m).toContain(a.result)
    }
    const c = flat(main.querySelector('[data-section="certificates"]'))
    for (const x of data.certificates) for (const s of [x.name, x.issuer, x.date]) expect(c).toContain(s)
  })

  it('only says numbers the site also says, and makes no stronger claims', () => {
    const site = JSON.stringify(data)
    const mine = flat(main) + ' ' + flat(side)
    for (const n of (flat(main.querySelector('[data-section="profile"]')) + ' ' + Object.values(t.bullets).flat().join(' ')).match(/\d[\d,.]*\d|\d/g) ?? []) {
      expect(site.includes(n) || ['2026', '3', '2'].includes(n), `number ${n}`).toBe(true)
    }
    expect(mine).not.toMatch(/\b(production|led|managed|expert|senior)\b/i)
    expect(mine).not.toMatch(/(?<!not )deployed to a real/i)
  })

  it('has no phone or address unless they are given', () => {
    expect(doc.querySelector('a[href^="tel:"]')).toBeNull()
    expect(flat(doc.body)).not.toMatch(/\+?\d[\d -]{8,}/)
  })
})

describe('Resume look', () => {
  const html = renderResume(dataEn, 'en', opts)

  it('uses the deep teal accent and its pale tint, both readable against the page and the sidebar', () => {
    expect(html).toContain('--accent: #1d5c63')
    expect(html).toContain('--tint: #e6f0f0')
    expect(contrast('#1d5c63', '#ffffff')).toBeGreaterThanOrEqual(4.5)
    expect(contrast('#1d5c63', '#e6f0f0')).toBeGreaterThanOrEqual(4.5)
  })

  it('keeps every font size at 8.5pt or more so it stays readable on paper', () => {
    const sizes = [...html.matchAll(/font-size:\s*([\d.]+)pt/g)].map((m) => parseFloat(m[1]))
    expect(sizes.length).toBeGreaterThan(3)
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(8.5)
  })

  it('makes the portrait a circle', () => {
    expect(html).toMatch(/img\.photo\s*{[^}]*border-radius:\s*50%/)
  })

  it('adds the phone as a tel link and the place as text when given', () => {
    const doc = parse(renderResume(dataEn, 'en', { ...opts, phone: '081-234-5678', location: 'Somewhere, Thailand' }))
    expect(doc.querySelector('a[href^="tel:"]')!.getAttribute('href')).toBe('tel:0812345678')
    expect(flat(doc.querySelector('aside'))).toContain('Somewhere, Thailand')
  })

  it('works without a photo and refuses an unsafe photo address', () => {
    expect(parse(renderResume(dataEn, 'en', { siteUrl: opts.siteUrl })).querySelector('img')).toBeNull()
    expect(() => renderResume(dataEn, 'en', { ...opts, photoSrc: 'javascript:alert(1)' })).toThrow()
  })

  it('escapes text', () => {
    const html2 = renderResume({ ...dataEn, name: 'A <b>&</b> B' }, 'en', opts)
    expect(html2).not.toContain('<b>&</b>')
    expect(parse(html2).querySelector('h1')!.textContent).toBe('A <b>&</b> B')
  })

  it('uses the given font CSS ahead of the page styles', () => {
    const h = renderResume(dataEn, 'en', { ...opts, fontCss: '@font-face{font-family:"X"}' })
    expect(h.indexOf('font-family:"X"')).toBeLessThan(h.indexOf('@page'))
  })
})
