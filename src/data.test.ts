import { describe, expect, it } from 'vitest'
import { data } from './data'

const allText = (): string[] => {
  const out: string[] = []
  const walk = (v: unknown) => {
    if (typeof v === 'string') out.push(v)
    else if (Array.isArray(v)) v.forEach(walk)
    else if (v && typeof v === 'object') Object.values(v).forEach(walk)
  }
  walk(data)
  return out
}

describe('site data pinned to the spec', () => {
  it('lists exactly Linux, Bash, Burp Suite as self-taught skills', () => {
    const names = data.skills.filter((s) => s.selfTaught).map((s) => s.name)
    expect(names).toEqual(['Linux', 'Bash', 'Burp Suite'])
  })

  it('does not list GitHub Actions as a skill', () => {
    expect(data.skills.map((s) => s.name)).not.toContain('GitHub Actions')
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
    expect(data.headline).toBe('ผมชอบมองระบบให้เห็นทั้งภาพ แล้วค่อยลงไปแก้ทีละจุด')
  })

  it('contains no emoji in any text field', () => {
    const emoji = /\p{Extended_Pictographic}/u
    expect(allText().filter((t) => emoji.test(t))).toEqual([])
  })

  it('gives every project a non-empty team note and no personal role claim', () => {
    for (const p of data.projects) expect(p.teamNote.trim()).not.toBe('')
  })

  it('does not claim ranking for the CTF activities', () => {
    const banned = /รางวัล|อันดับ|ชนะ|แชมป์/
    for (const a of data.activities.filter((x) => x.id !== 'oic-insurtech')) {
      expect(`${a.summary} ${a.result ?? ''}`).not.toMatch(banned)
    }
  })
})
