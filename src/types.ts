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
  /** Phrases inside summary to mark; each must occur exactly once. */
  highlights: string[]
  stack: string[]
  teamNote: string
  links: Link[]
  image?: string
  featured?: boolean
}

export type Activity = Source & {
  kind: 'activity'
  summary: string
  /** Phrases inside summary to mark; each must occur exactly once. */
  highlights: string[]
  result?: string
  /** Relative path of the certificate file in public/, if there is one. */
  certificate?: string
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
  /** How the skill was used in a source, by source id. Only written where the site already states it. */
  usage?: Record<string, string>
}

export type Certificate = {
  name: string
  issuer: string
  date: string
  /** Relative path of the certificate file in public/, if there is one. */
  href?: string
}

export type Lang = 'en' | 'th'

/** Every piece of interface text, so a language is one object. */
export type Ui = {
  nav: {
    label: string
    projects: string
    skills: string
    activities: string
    education: string
    contact: string
  }
  sections: {
    projects: string
    skills: string
    activities: string
    education: string
    contact: string
  }
  resume: { download: string; soon: string }
  photoAlt: string
  waiting: string
  shotAlt: (name: string) => string
  contactLead: string
  contact: { headline: string; copy: string; copied: string; listLabel: string }
  footer: string
  certificatesLabel: string
  certificate: {
    /** Visible link text. */
    view: string
    /** Accessible name of one link; it must start with the visible text. */
    label: (subject: string) => string
  }
  skills: {
    lead: string
    graphLead: string
    detail: string
    close: string
    usedIn: (count: number) => string
    uses: (count: number) => string
    seeWork: string
    seeActivities: string
    /** Accessible name of a count button; it must start with the visible number. */
    open: (count: number, name: string) => string
  }
  /** Visible text of the toggle: the name of the language it switches to. */
  switchTo: string
}

export type SiteData = {
  lang: Lang
  ui: Ui
  name: string
  /** Short line under the name, e.g. the fields I am aiming at. */
  role: string
  /** Education line. */
  tagline: string
  /** What the internship search is open to; shown as a pill. */
  openTo: string
  /** Path of the resume PDF once it exists; the button stays disabled until then. */
  resumeHref?: string
  headline: string
  intro: string
  /** Phrases inside intro to mark; each must occur exactly once. */
  highlights: string[]
  contacts: Link[]
  projects: Project[]
  activities: Activity[]
  skills: Skill[]
  education: { degree: string; school: string; expected: string; gpax: string }
  certificates: Certificate[]
}
