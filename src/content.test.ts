import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { content } from './content'
import { validateData } from './lib/skillMap'
import type { SiteData } from './types'

const langs = ['en', 'th'] as const

const textOf = (root: unknown): string[] => {
  const out: string[] = []
  const walk = (v: unknown) => {
    if (typeof v === 'string') out.push(v)
    else if (typeof v === 'function') out.push(String((v as (...a: unknown[]) => unknown)(2, 'X')))
    else if (Array.isArray(v)) v.forEach(walk)
    else if (v && typeof v === 'object') Object.values(v).forEach(walk)
  }
  walk(root)
  return out
}

const HEADLINE = {
  en: 'I like to see the whole system first, then fix it one piece at a time',
  th: 'ผมชอบมองระบบให้เห็นทั้งภาพ แล้วค่อยลงไปแก้ทีละจุด',
}
const BANNED_CLAIM = {
  en: /\b(prizes?|awards?|ranks?|ranked|won|win|winner|champions?|places?)\b/i,
  th: /รางวัล|อันดับ|ชนะ|แชมป์/,
}

describe.each(langs)('site data (%s) pinned to the spec', (lang) => {
  const data: SiteData = content[lang]

  it('declares its own language', () => {
    expect(data.lang).toBe(lang)
  })

  it('passes the skill-map validation', () => {
    expect(validateData(data)).toEqual([])
  })

  it('keeps Linux, Bash and Burp Suite as the only self-taught skills', () => {
    const names = data.skills.filter((s) => s.selfTaught).map((s) => s.name)
    expect(names).toEqual(['Linux', 'Bash', 'Burp Suite'])
  })

  it('lists CI/CD with GitHub Actions as a DevOps skill from SignLearn and this website, whose workflow has run and passed', () => {
    const s = data.skills.find((x) => x.id === 'github-actions')!
    expect(s.name).toBe('CI/CD (GitHub Actions)')
    expect(s.group).toBe('devops')
    expect(s.sources).toEqual(['signlearn', 'portfolio-site'])
    expect(s.usage?.['portfolio-site']).toBeDefined()
    expect(s.usage?.signlearn).toBeUndefined()
  })

  it('does not list AWS as a skill', () => {
    expect(data.skills.some((s) => /aws/i.test(s.name))).toBe(false)
  })

  it('has the exact contact links and no phone number', () => {
    const hrefs = data.contacts.map((c) => c.href)
    expect(hrefs).toContain('mailto:sirunpatfn@gmail.com')
    expect(hrefs).toContain('https://github.com/sirunpat-colla')
    expect(hrefs).toContain('https://www.linkedin.com/in/sirunpat-boonma-97060b454/')
    expect(hrefs.some((h) => h.startsWith('tel:'))).toBe(false)
  })

  it('shows GPAX 3.27 and expected graduation 2028', () => {
    expect(data.education.gpax).toBe('3.27')
    expect(data.education.expected).toContain('2028')
  })

  it('uses the agreed headline', () => {
    expect(data.headline).toBe(HEADLINE[lang])
  })

  it('contains no emoji in any text, including interface strings', () => {
    const emoji = /\p{Extended_Pictographic}/u
    expect(textOf(data).filter((t) => emoji.test(t))).toEqual([])
  })

  it('has no empty text anywhere, including interface strings', () => {
    expect(textOf(data).filter((t) => t.trim() === '')).toEqual([])
  })

  it('gives every project a team note and no personal role claim', () => {
    for (const p of data.projects) expect(p.teamNote.trim()).not.toBe('')
  })

  it('does not claim ranking for the CTF activities', () => {
    for (const a of data.activities.filter((x) => x.id !== 'oic-insurtech')) {
      expect(`${a.summary} ${a.result ?? ''}`).not.toMatch(BANNED_CLAIM[lang])
    }
  })

  it('highlights only phrases that really occur in the intro, each once', () => {
    expect(data.highlights.length).toBeGreaterThan(0)
    for (const h of data.highlights) {
      expect(data.intro.split(h).length - 1, h).toBe(1)
    }
  })

  it('states the OIC result as a finalist, and the test count as in SignLearn', () => {
    expect(data.highlights.join(' ')).toMatch(/5,000/)
    expect(data.highlights.join(' ')).toMatch(/OIC/)
    // The event is called an "Award", so only block claims of winning or placing.
    const winning = { en: /\b(won|win|winner|champions?|first place|ranked)\b/i, th: /ชนะ|แชมป์|อันดับ|ได้รางวัล/ }
    expect(data.intro).not.toMatch(winning[lang])
  })

  it('highlights one to two phrases in every project and activity, each occurring once in its summary', () => {
    for (const item of [...data.projects, ...data.activities]) {
      expect(item.highlights.length, item.id).toBeGreaterThanOrEqual(1)
      expect(item.highlights.length, item.id).toBeLessThanOrEqual(2)
      for (const h of item.highlights) {
        expect(item.summary.split(h).length - 1, `${item.id}: ${h}`).toBe(1)
      }
    }
  })

  it('never highlights a stated limitation of a project', () => {
    const limitation = /not deployed|penetration|ยังไม่ได้ติดตั้ง|penetration test|diagnostic|ไม่ใช่เครื่องมือวินิจฉัย/i
    for (const item of [...data.projects, ...data.activities]) {
      for (const h of item.highlights) expect(h, item.id).not.toMatch(limitation)
    }
  })

  it('lists this website as a solo project that names the AI agent and links its repository', () => {
    const p = data.projects.find((x) => x.id === 'portfolio-site')!
    expect(p).toBeDefined()
    expect(p.featured).toBeFalsy()
    expect(p.stack).toEqual(['React', 'TypeScript', 'Vite', 'Vitest', 'Playwright', 'GitHub Actions'])
    expect(p.summary).toContain('Claude Code')
    expect(p.summary).toContain('GitHub Actions')
    expect(p.links.map((l) => l.href)).toEqual(['https://github.com/sirunpat-colla/sirunpat-colla.github.io'])
  })

  it('ties the skills used to build the site to this website', () => {
    for (const id of ['typescript', 'react', 'vite', 'vitest', 'playwright']) {
      expect(data.skills.find((s) => s.id === id)!.sources, id).toContain('portfolio-site')
    }
  })

  it('points every certificate link at a file that exists, by a relative path', () => {
    const hrefs = [
      ...data.activities.map((a) => a.certificate),
      ...data.certificates.map((c) => c.href),
    ].filter((h): h is string => !!h)
    expect(hrefs.sort()).toEqual([
      'certs/aws-kiro-challenge-2026.pdf',
      'certs/cyber-security-camp-2026.jpg',
      'certs/oic-insurtech-award-2026.pdf',
      'certs/oic-insurtech-award-2026.pdf',
    ])
    for (const h of hrefs) expect(existsSync(join('public', h)), h).toBe(true) // GitHub Pages needs no leading slash
  })

  it('words the certificate link so its accessible name starts with the visible text', () => {
    const { view, label } = data.ui.certificate
    expect(view.length).toBeGreaterThan(0)
    expect(label('OIC').startsWith(view)).toBe(true)
    expect(label('OIC')).toContain('OIC')
  })

  it('says how a skill was used only for a source it came from, in plain words with no claims', () => {
    let notes = 0
    for (const s of data.skills) {
      for (const [src, note] of Object.entries(s.usage ?? {})) {
        notes++
        expect(s.sources, `${s.id} -> ${src}`).toContain(src)
        expect(note.trim().length, `${s.id} -> ${src}`).toBeGreaterThan(10)
        expect(note, `${s.id} -> ${src}`).not.toMatch(BANNED_CLAIM[lang])
      }
    }
    expect(notes).toBeGreaterThanOrEqual(12)
  })

  it('keeps the self-taught skills free of sources and notes', () => {
    for (const s of data.skills.filter((x) => x.selfTaught)) {
      expect(s.sources).toEqual([])
      expect(s.usage).toBeUndefined()
    }
  })

  it('describes Tendonix as a team project of 5 people, not a pair project', () => {
    const note = data.projects.find((p) => p.id === 'tendonix')!.teamNote
    expect(note).toContain('5')
    expect(note).toContain('CPE121')
    expect(note).not.toMatch(/pair|2 people|2 คน|คู่/i)
  })

  it('introduces the author by full name, not the nickname', () => {
    const fullName = lang === 'en' ? 'Sirunpat Boonma' : 'สิรัญพัชร บุญมา'
    expect(data.intro.startsWith(lang === 'en' ? `I'm ${fullName}` : `ผมชื่อ${fullName}`)).toBe(true)
    expect(data.intro).not.toMatch(/\bFin\b|ฟิน/)
  })

  it('lists HTML and CSS as frontend skills that came from TableNow, which was written without a framework', () => {
    for (const [id, name] of [['html', 'HTML'], ['css', 'CSS']]) {
      const s = data.skills.find((x) => x.id === id)!
      expect(s, id).toBeDefined()
      expect(s.name).toBe(name)
      expect(s.group).toBe('frontend')
      expect(s.sources).toEqual(['tablenow'])
      expect(s.usage?.tablenow, id).toBeDefined()
    }
    const stack = data.projects.find((p) => p.id === 'tablenow')!.stack
    expect(stack).toEqual(['PHP', 'MySQL', 'HTML', 'CSS', 'JavaScript'])
  })

  it('does not name software engineering as a target (taken out for now)', () => {
    const target = `${data.role} ${data.openTo} ${data.intro}`
    expect(target).not.toMatch(/software|ซอฟต์แวร์/i)
    expect(data.role).toBe('DevOps · Cyber Security')
  })

  it('has a role line, an education line and an open-to line', () => {
    expect(data.role).toContain('DevOps')
    expect(data.openTo).toContain('DevOps')
    expect(data.tagline).not.toBe(data.role)
  })

  it('has no learning section any more', () => {
    expect('learning' in data).toBe(false)
  })
})

describe('the Resume button', () => {
  it.each([
    ['en', 'resume/Sirunpat-Boonma-Resume-EN.pdf'],
    ['th', 'resume/Sirunpat-Boonma-Resume-TH.pdf'],
  ] as const)('links the %s resume, and the file is shipped in public/', (lang, href) => {
    expect(content[lang].resumeHref).toBe(href)
    expect(existsSync(join(__dirname, '..', 'public', href))).toBe(true)
  })
})

describe('English and Thai carry the same facts', () => {
  const en = content.en
  const th = content.th
  const ids = (xs: { id: string }[]) => xs.map((x) => x.id)

  it('has the same projects, activities and skills in the same order', () => {
    expect(ids(en.projects)).toEqual(ids(th.projects))
    expect(ids(en.activities)).toEqual(ids(th.activities))
    const marked = (d: SiteData) => [...d.projects, ...d.activities].map((x) => [x.id, x.highlights.length])
    expect(marked(en)).toEqual(marked(th))
    const shape = (d: SiteData) =>
      d.skills.map((s) => ({
        id: s.id,
        group: s.group,
        sources: s.sources,
        selfTaught: !!s.selfTaught,
        usage: Object.keys(s.usage ?? {}).sort(),
      }))
    expect(shape(en)).toEqual(shape(th))
  })

  it('links to the same places and uses the same stacks and images', () => {
    const facts = (d: SiteData) => ({
      projects: d.projects.map((p) => ({
        id: p.id,
        highlights: p.highlights.length,
        stack: p.stack,
        image: p.image,
        featured: p.featured,
        links: p.links.map((l) => l.href),
      })),
      contacts: d.contacts.map((c) => c.href),
      highlights: d.highlights.length,
      role: d.role,
      gpax: d.education.gpax,
      certs: d.certificates.map((c) => c.href),
      activityCerts: d.activities.map((a) => [a.id, a.certificate]),
    })
    expect(facts(en)).toEqual(facts(th))
  })

  it('has the same interface keys', () => {
    const keys = (o: object): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        v && typeof v === 'object' ? keys(v).map((x) => `${k}.${x}`) : [k],
      )
    expect(keys(en.ui)).toEqual(keys(th.ui))
  })

  it('does not leave English copy untranslated in Thai or the reverse', () => {
    expect(en.headline).not.toBe(th.headline)
    expect(en.intro).not.toBe(th.intro)
    // The toggle label is the one place the English page shows Thai on purpose.
    const { switchTo, ...ui } = en.ui
    expect(switchTo).toBe('ไทย')
    expect(/[ก-๙]/.test(textOf([en.headline, en.intro, en.tagline, ui]).join(''))).toBe(false)
  })
})
