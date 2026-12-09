export type Link = { label: string; href: string }

export type Source = {
  id: string
  name: string
  /** Shorter label for the skill-map buttons when the full name is long. */
  shortName?: string
  kind: 'project' | 'activity'
}

export type Project = Source & {
  kind: 'project'
  summary: string
  stack: string[]
  teamNote: string
  links: Link[]
  image?: string
  featured?: boolean
}

export type Activity = Source & {
  kind: 'activity'
  summary: string
  result?: string
  links: Link[]
}

export type SkillGroup =
  | 'language'
  | 'frontend'
  | 'backend'
  | 'devops'
  | 'security'
  | 'ai'
  | 'testing'

export type Skill = {
  id: string
  name: string
  group: SkillGroup
  sources: string[]
  selfTaught?: boolean
}

export type Certificate = { name: string; issuer: string; date: string }

export type SiteData = {
  name: string
  tagline: string
  /** Path of the resume PDF once it exists; the button stays disabled until then. */
  resumeHref?: string
  headline: string
  intro: string
  contacts: Link[]
  projects: Project[]
  activities: Activity[]
  skills: Skill[]
  learning: string[]
  education: { degree: string; school: string; expected: string; gpax: string }
  certificates: Certificate[]
}
