import { describe, expect, it } from 'vitest'
import { dataTh as data } from '../data'
import type { SiteData } from '../types'
import { skillsOf, sourcesOf, validateData } from './skillMap'

// structuredClone cannot copy the interface functions, so clone the content
// part and share the (never mutated) interface strings.
const clone = (): SiteData => ({ ...structuredClone({ ...data, ui: undefined }), ui: data.ui }) as SiteData

describe('sourcesOf / skillsOf', () => {
  it('returns SignLearn as a source of the docker skill', () => {
    expect(sourcesOf(data, 'docker').map((s) => s.id)).toContain('signlearn')
  })

  it('returns docker and postgresql for the signlearn project', () => {
    const ids = skillsOf(data, 'signlearn').map((s) => s.id)
    expect(ids).toContain('docker')
    expect(ids).toContain('postgresql')
  })

  it('returns an empty list for an unknown skill or source', () => {
    expect(sourcesOf(data, 'nope')).toEqual([])
    expect(skillsOf(data, 'nope')).toEqual([])
  })
})

describe('validateData', () => {
  it('passes for the real site data', () => {
    expect(validateData(data)).toEqual([])
  })

  it('reports a non-self-taught skill that has no sources', () => {
    const d = clone()
    d.skills.find((s) => s.id === 'docker')!.sources = []
    expect(validateData(d).join('\n')).toContain('docker')
  })

  it('reports a skill whose source id does not exist', () => {
    const d = clone()
    d.skills.find((s) => s.id === 'docker')!.sources = ['ghost-project']
    expect(validateData(d).join('\n')).toContain('ghost-project')
  })

  it('reports a self-taught skill that has sources', () => {
    const d = clone()
    const linux = d.skills.find((s) => s.id === 'linux')!
    linux.sources = ['signlearn']
    expect(validateData(d).join('\n')).toContain('linux')
  })

  it('reports duplicate ids', () => {
    const d = clone()
    d.skills.push({ ...d.skills[0] })
    expect(validateData(d).join('\n')).toContain(d.skills[0].id)
  })

  it('reports a link that is not https or mailto', () => {
    const d = clone()
    d.contacts[0] = { label: 'bad', href: 'http://example.com' }
    expect(validateData(d).join('\n')).toContain('http://example.com')
  })

  it('reports a project that no skill points to', () => {
    const d = clone()
    for (const s of d.skills) s.sources = s.sources.filter((x) => x !== 'tendonix')
    expect(validateData(d).join('\n')).toContain('tendonix')
  })
})
