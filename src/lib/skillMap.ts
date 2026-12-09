import type { Link, SiteData, Skill, Source } from '../types'

const allSources = (d: SiteData): Source[] => [...d.projects, ...d.activities]

/** Projects/activities a skill came from. */
export function sourcesOf(d: SiteData, skillId: string): Source[] {
  const skill = d.skills.find((s) => s.id === skillId)
  if (!skill) return []
  return allSources(d).filter((s) => skill.sources.includes(s.id))
}

/** Skills that were used in a project/activity. */
export function skillsOf(d: SiteData, sourceId: string): Skill[] {
  return d.skills.filter((s) => s.sources.includes(sourceId))
}

/** Where a source's card sits on the page. */
export const anchorOf = (s: Source): string => `#${s.kind}-${s.id}`

/** Which section to send the reader to: Work if any source is a project, else Activities. */
export const jumpTarget = (sources: Source[]): 'projects' | 'activities' =>
  sources.some((s) => s.kind === 'project') ? 'projects' : 'activities'

const SAFE_HREF = /^(https:\/\/|mailto:)/

/** Returns a list of problems in the data; an empty list means it is valid. */
export function validateData(d: SiteData): string[] {
  const problems: string[] = []
  const sourceIds = new Set(allSources(d).map((s) => s.id))

  const seen = new Set<string>()
  const ids = [...d.projects, ...d.activities, ...d.skills].map((x) => x.id)
  for (const id of ids) {
    if (seen.has(id)) problems.push(`duplicate id: ${id}`)
    seen.add(id)
  }

  for (const skill of d.skills) {
    if (skill.selfTaught) {
      if (skill.sources.length > 0) {
        problems.push(`self-taught skill "${skill.id}" must not have sources`)
      }
      continue
    }
    if (skill.sources.length === 0) {
      problems.push(`skill "${skill.id}" has no source project or activity`)
    }
    for (const src of Object.keys(skill.usage ?? {})) {
      if (!skill.sources.includes(src)) {
        problems.push(`skill "${skill.id}" has a usage note for "${src}", which is not one of its sources`)
      }
    }
    for (const src of skill.sources) {
      if (!sourceIds.has(src)) {
        problems.push(`skill "${skill.id}" points to unknown source "${src}"`)
      }
    }
  }

  const links: Link[] = [
    ...d.contacts,
    ...d.projects.flatMap((p) => p.links),
    ...d.activities.flatMap((a) => a.links),
  ]
  for (const link of links) {
    if (!SAFE_HREF.test(link.href)) {
      problems.push(`link "${link.label}" must be https or mailto: ${link.href}`)
    }
  }

  for (const p of d.projects) {
    if (skillsOf(d, p.id).length === 0) {
      problems.push(`project "${p.id}" has no skills pointing to it`)
    }
  }

  return problems
}
