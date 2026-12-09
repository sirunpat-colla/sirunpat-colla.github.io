import { describe, expect, it } from 'vitest'
import { dataEn, dataTh } from '../data'
import type { Lang, SiteData } from '../types'
import { CV_TEXT, ROLES, ROLE_FOLDER, type Role } from './cv.content'
import { renderCv } from './cv'
import { renderResume } from './resume'

const sets: [Lang, SiteData][] = [
  ['en', dataEn],
  ['th', dataTh],
]
const opts = { siteUrl: 'https://sirunpat-colla.github.io' }
const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html')
const text = (html: string) => parse(html).body.textContent!.replace(/\s+/g, ' ')

describe('CV roles', () => {
  it('has the three directions, each with its own folder name', () => {
    expect(ROLES).toEqual(['devops', 'cyber', 'se'])
    expect(ROLE_FOLDER).toEqual({ devops: 'DevOps', cyber: 'Cybersecurity', se: 'Software-Engineer' })
  })

  it('keeps Security short on the DevOps and Software Engineer CVs and full on the Cybersecurity CV', () => {
    for (const lang of ['en', 'th'] as Lang[]) {
      const sec = (r: Role) => CV_TEXT[lang].roles[r].skills.find((x) => x.label === 'Security')!.ids
      expect(sec('devops').length).toBeLessThanOrEqual(5)
      expect(sec('se').length).toBeLessThanOrEqual(3)
      expect(sec('cyber').length).toBeGreaterThanOrEqual(12)
      for (const id of sec('devops')) expect(sec('cyber')).toContain(id)
    }
  })

  it('only names skills, projects and bullets that exist', () => {
    for (const [lang, data] of sets) {
      const skillIds = new Set(data.skills.map((s) => s.id))
      const projectIds = new Set(data.projects.map((p) => p.id))
      for (const r of ROLES) {
        const role = CV_TEXT[lang].roles[r]
        for (const row of role.skills) for (const id of row.ids) expect(skillIds.has(id), `${lang} ${r} ${id}`).toBe(true)
        for (const id of role.projects) {
          expect(projectIds.has(id), `${lang} ${r} ${id}`).toBe(true)
          expect(role.bullets[id] ?? CV_TEXT[lang].bullets[id], `${lang} ${r} ${id}`).toBeTruthy()
        }
      }
    }
  })
})

describe.each(sets.flatMap(([lang, data]) => ROLES.map((role) => [lang, role, data] as const)))(
  'CV (%s, %s)',
  (lang, role, data) => {
    const cfg = CV_TEXT[lang].roles[role]
    const html = renderCv(data, lang, role, opts)
    const doc = parse(html)
    const plain = text(html)

    it('is a complete A4 document in the right language', () => {
      expect(html.startsWith('<!DOCTYPE html>')).toBe(true)
      expect(doc.documentElement.lang).toBe(lang)
      expect(html).toMatch(/@page\s*{[^}]*A4/)
    })

    it('has the name as the one h1 and the role subtitle under it', () => {
      const h1 = doc.querySelectorAll('h1')
      expect(h1).toHaveLength(1)
      expect(h1[0].textContent).toBe(data.name)
      expect(doc.querySelector('.role')!.textContent).toBe(cfg.subtitle)
    })

    it('lists every contact the site lists, as links, plus the portfolio address', () => {
      for (const c of data.contacts) expect(doc.querySelector(`a[href="${c.href}"]`), c.label).not.toBeNull()
      expect(doc.querySelector(`a[href="${opts.siteUrl}"]`)).not.toBeNull()
    })

    it('states the education exactly as the site does', () => {
      for (const s of [data.education.degree, data.education.school, data.education.expected, data.education.gpax]) {
        expect(plain).toContain(s)
      }
    })

    it('shows the projects this role picks, in its order, with team note and bullets', () => {
      const names = [...doc.querySelectorAll('[data-project] h3')].map((h) => h.textContent)
      expect(names).toEqual(cfg.projects.map((id) => data.projects.find((p) => p.id === id)!.name))
      for (const id of cfg.projects) {
        const p = data.projects.find((x) => x.id === id)!
        expect(plain, id).toContain(p.teamNote)
        for (const b of cfg.bullets[id] ?? CV_TEXT[lang].bullets[id]) expect(plain, id).toContain(b)
        for (const l of p.links) expect(doc.querySelector(`a[href="${l.href}"]`), l.href).not.toBeNull()
      }
    })

    it('keeps the honest limits of SignLearn wherever it appears', () => {
      if (!cfg.projects.includes('signlearn')) return
      const b = (cfg.bullets.signlearn ?? CV_TEXT[lang].bullets.signlearn).join(' ')
      expect(b).toContain('Claude Code')
      expect(b).toMatch(lang === 'en' ? /Not deployed/ : /ยังไม่ได้ติดตั้ง/)
      expect(b).toMatch(lang === 'en' ? /no penetration test/ : /ยังไม่ได้ทำ penetration test/)
    })

    it('lists the skill rows of this role by name', () => {
      const labels = [...doc.querySelectorAll('[data-skill-row] dt')].map((e) => e.textContent)
      expect(labels).toEqual(cfg.skills.map((r) => r.label))
      for (const row of cfg.skills) {
        for (const id of row.ids) expect(plain, id).toContain(data.skills.find((s) => s.id === id)!.name)
      }
    })

    it('puts the role’s own direction first in the skills', () => {
      const first = [...doc.querySelectorAll('[data-skill-row] dt')][0].textContent
      expect(first).toBe({ devops: 'DevOps', cyber: 'Security', se: 'Languages' }[role])
    })

    it('lists every competition and certificate with its facts', () => {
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

    it('orders competitions before projects only on the Cybersecurity CV', () => {
      const heads = [...doc.querySelectorAll('section[data-section]')].map((s) => s.getAttribute('data-section'))
      expect(heads.indexOf('activities') < heads.indexOf('projects')).toBe(role === 'cyber')
    })

    it('only says numbers the site also says', () => {
      const site = JSON.stringify(data)
      const cv = [
        cfg.profile,
        ...Object.values(cfg.bullets).flat(),
        ...Object.values(CV_TEXT[lang].bullets).flat(),
        ...Object.values(CV_TEXT[lang].activityLines),
      ].join(' ')
      for (const n of cv.match(/\d[\d,.]*\d|\d/g) ?? []) {
        expect(site.includes(n) || ['2026', '3', '2'].includes(n), `number ${n} is not on the site`).toBe(true)
      }
    })

    it('does not claim things the site does not claim', () => {
      expect(plain).not.toMatch(/\b(production|led|managed|expert|senior)\b/i)
      expect(plain).not.toMatch(/(?<!not )deployed to a real/i)
    })

    it('has no photo, phone or address unless they are given', () => {
      expect(doc.querySelector('img')).toBeNull()
      expect(doc.querySelector('a[href^="tel:"]')).toBeNull()
      expect(plain).not.toMatch(/\+?\d[\d -]{8,}/)
    })
  },
)

describe('CV wording', () => {
  it('calls the portfolio project My Portfolio Web everywhere: on the site, the CV and the resume, in English and Thai', () => {
    const name = (d: SiteData) => d.projects.find((p) => p.id === 'portfolio-site')!.name
    expect(name(dataEn)).toBe('My Portfolio Web')
    expect(name(dataTh)).toBe('เว็บพอร์ตโฟลิโอของฉัน')
    expect(renderCv(dataEn, 'en', 'devops', opts)).toContain('My Portfolio Web')
    expect(renderResume(dataEn, 'en', opts)).toContain('My Portfolio Web')
    expect(JSON.stringify(dataEn)).not.toContain('This website')
  })

  it('fills the Cybersecurity CV with the same five projects as the others, security work first', () => {
    for (const lang of ['en', 'th'] as Lang[]) {
      const p = CV_TEXT[lang].roles.cyber.projects
      expect([...p].sort()).toEqual([...CV_TEXT[lang].roles.devops.projects].sort())
      expect(p.slice(0, 2)).toEqual(['tablenow', 'signlearn'])
    }
  })
})

describe('CV options', () => {
  const render = (extra = {}) => parse(renderCv(dataEn, 'en', 'devops', { ...opts, ...extra }))

  it('adds the photo, with a text alternative, when one is given', () => {
    const img = render({ photoSrc: 'data:image/jpeg;base64,AAAA' }).querySelector('img')!
    expect(img.getAttribute('src')).toBe('data:image/jpeg;base64,AAAA')
    expect(img.getAttribute('alt')).toBe(dataEn.ui.photoAlt)
  })

  it('adds the phone number as a tel link and the place as plain text, when given', () => {
    const doc = render({ phone: '081-234-5678', location: 'Nakhon Si Thammarat, Thailand' })
    const a = doc.querySelector('a[href^="tel:"]')!
    expect(a.getAttribute('href')).toBe('tel:0812345678')
    expect(a.textContent).toBe('081-234-5678')
    expect(doc.querySelector('.contact')!.textContent).toContain('Nakhon Si Thammarat, Thailand')
  })

  it('puts the contacts in a column inside the header', () => {
    const html = renderCv(dataEn, 'en', 'devops', opts)
    expect(parse(html).querySelector('header .contact')).not.toBeNull()
    expect(html).toMatch(/\.contact\s*{[^}]*flex-direction:\s*column/)
  })

  it('uses the given font CSS ahead of the page styles', () => {
    const html = renderCv(dataEn, 'en', 'devops', { ...opts, fontCss: '@font-face{font-family:"X";src:url(data:font/woff2;base64,AA)}' })
    expect(html.indexOf('font-family:"X"')).toBeGreaterThan(-1)
    expect(html.indexOf('font-family:"X"')).toBeLessThan(html.indexOf('@page'))
  })

  it('escapes text so a stray character cannot break the page', () => {
    const d = { ...dataEn, name: 'A <b>&</b> B' }
    const html = renderCv(d, 'en', 'devops', opts)
    expect(html).not.toContain('<b>&</b>')
    expect(parse(html).querySelector('h1')!.textContent).toBe('A <b>&</b> B')
  })

  it('refuses a photo address that is not an image data URI or a local path', () => {
    expect(() => renderCv(dataEn, 'en', 'devops', { ...opts, photoSrc: 'javascript:alert(1)' })).toThrow()
  })
})
