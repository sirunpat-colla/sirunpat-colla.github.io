import type { Lang, SiteData } from '../types.ts'
import { CV_TEXT, type Role } from './cv.content.ts'

export type CvOptions = {
  /** Where the portfolio lives; printed as a link in the contact column. */
  siteUrl: string
  /** An image data URI (or local path) for the optional photo. Left out by default. */
  photoSrc?: string
  /** Not stored on the site, so they are only printed when given. */
  phone?: string
  location?: string
  /** @font-face rules to place ahead of the page styles (the build script embeds the site font). */
  fontCss?: string
}

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const shown = (href: string) => href.replace(/^mailto:/, '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

export const link = (href: string, label = shown(href)) => `<a href="${esc(href)}">${esc(label)}</a>`

const STROKE = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"'
const svg = (body: string) => `<svg viewBox="0 0 24 24" width="11" height="11" aria-hidden="true" ${STROKE}>${body}</svg>`
export const ICON = {
  mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  phone: svg('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>'),
  pin: svg('<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  linkedin: svg('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5M8 8v.01M12 16v-5m0 2.5c0-1.4 1-2.5 2.3-2.5S16 12 16 13.5V16"/>'),
  github: svg('<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>'),
  globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>'),
}

const CSS = `
@page { size: A4; margin: 8.5mm 14mm; }
* { box-sizing: border-box; }
html { font-family: "IBM Plex Sans Thai", "Segoe UI", "Leelawadee UI", Arial, sans-serif; color: #1a1d23; font-size: 8.8pt; line-height: 1.34; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; }
a { color: #25507f; text-decoration: none; }
header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
h1 { margin: 0; font-size: 21pt; line-height: 1.15; font-weight: 700; letter-spacing: -0.01em; }
.role { margin: 2px 0 0; font-size: 10pt; font-weight: 600; color: #25507f; }
.side { display: flex; gap: 12px; align-items: flex-start; }
img.photo { width: 24mm; height: 30mm; object-fit: cover; flex: none; }
.contact { margin: 2px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 2px; font-size: 8.4pt; }
.contact li { display: flex; align-items: center; gap: 6px; }
.contact svg { color: #25507f; flex: none; }
h2 { margin: 9px 0 3px; padding-bottom: 2px; font-size: 8.6pt; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #25507f; border-bottom: 0.75pt solid #d3d7de; }
p { margin: 0; }
.entry { margin-top: 4px; break-inside: avoid; }
.row { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
h3 { margin: 0; font-size: 9pt; font-weight: 700; }
.meta { color: #4a4f58; font-size: 8.4pt; white-space: nowrap; }
.sub { margin: 0; font-style: italic; color: #4a4f58; font-size: 8.4pt; }
ul.points { margin: 1px 0 0; padding-left: 12px; }
ul.points li { margin: 0; padding-left: 1px; }
dl { margin: 0; display: grid; grid-template-columns: 74px 1fr; gap: 2px 10px; }
dt { font-weight: 700; }
dd { margin: 0; }
.cert .row { margin-top: 1px; }
html[lang="th"] h2 { letter-spacing: 0; font-size: 9.2pt; }
`

function head(data: SiteData, subtitle: string, o: CvOptions): string {
  const items: string[] = []
  const add = (icon: string, inner: string) => items.push(`<li>${icon}<span>${inner}</span></li>`)
  const mail = data.contacts.find((c) => c.href.startsWith('mailto:'))
  const linkedin = data.contacts.find((c) => c.href.includes('linkedin.com'))
  const github = data.contacts.find((c) => c.href.includes('github.com'))
  if (mail) add(ICON.mail, link(mail.href))
  if (o.phone) add(ICON.phone, `<a href="tel:${esc(o.phone.replace(/[^\d+]/g, ''))}">${esc(o.phone)}</a>`)
  if (o.location) add(ICON.pin, esc(o.location))
  if (linkedin) add(ICON.linkedin, link(linkedin.href))
  if (github) add(ICON.github, link(github.href))
  add(ICON.globe, link(o.siteUrl))
  for (const c of data.contacts) {
    if (![mail, linkedin, github].includes(c)) add(ICON.globe, link(c.href))
  }
  const photo = o.photoSrc ? `<img class="photo" src="${esc(o.photoSrc)}" alt="${esc(data.ui.photoAlt)}">` : ''
  return `<header>
  <div>
    <h1>${esc(data.name)}</h1>
    <p class="role">${esc(subtitle)}</p>
  </div>
  <div class="side">${photo}<ul class="contact">${items.join('')}</ul></div>
</header>`
}

export const projectLink = (l: { label: string; href: string }) =>
  link(l.href, l.href.includes('github.com') ? 'GitHub' : l.label)

function projects(data: SiteData, lang: Lang, role: Role): string {
  const cfg = CV_TEXT[lang].roles[role]
  return cfg.projects
    .map((id) => {
      const p = data.projects.find((x) => x.id === id)!
      const bullets = cfg.bullets[id] ?? CV_TEXT[lang].bullets[id]
      const sub = [esc(p.stack.join(', ')), ...p.links.map(projectLink)].join(' · ')
      return `<div class="entry" data-project>
  <div class="row"><h3>${esc(CV_TEXT[lang].projectNames[id] ?? p.name)}</h3><span class="meta">${esc(p.teamNote)}</span></div>
  <p class="sub">${sub}</p>
  <ul class="points">${bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
</div>`
    })
    .join('\n')
}

function skills(data: SiteData, lang: Lang, role: Role): string {
  return CV_TEXT[lang].roles[role].skills
    .map((row) => {
      const names = row.ids.map((id) => data.skills.find((s) => s.id === id)!.name)
      return `<div data-skill-row style="display:contents"><dt>${esc(row.label)}</dt><dd>${esc(names.join(', '))}</dd></div>`
    })
    .join('\n')
}

function activities(data: SiteData, lang: Lang): string {
  return data.activities
    .map(
      (a) => `<div class="entry">
  <div class="row"><h3>${esc(a.name)}</h3>${a.result ? `<span class="meta">${esc(a.result)}</span>` : ''}</div>
  <p>${esc(CV_TEXT[lang].activityLines[a.id])}</p>
</div>`,
    )
    .join('\n')
}

/** The whole CV as one HTML document, built only from the site data and cv.content.ts. */
export function renderCv(data: SiteData, lang: Lang, role: Role, o: CvOptions): string {
  if (o.photoSrc && !/^(data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+|[\w./-]+\.(jpe?g|png|webp))$/.test(o.photoSrc)) {
    throw new Error('photoSrc must be an image data URI or a plain relative path to a jpg, png or webp file')
  }
  const t = CV_TEXT[lang]
  const cfg = t.roles[role]
  const e = data.education
  const sections = {
    profile: `<section data-section="profile"><h2>${t.titles.profile}</h2><p>${esc(cfg.profile)}</p></section>`,
    education: `<section data-section="education"><h2>${t.titles.education}</h2>
  <div class="entry"><div class="row"><h3>${esc(e.degree)} | ${esc(e.school)}</h3><span class="meta">${esc(e.expected)}</span></div>
  <p class="sub">GPAX ${esc(e.gpax)}</p></div>
</section>`,
    projects: `<section data-section="projects"><h2>${t.titles.projects}</h2>
${projects(data, lang, role)}
</section>`,
    activities: `<section data-section="activities"><h2>${t.titles.activities}</h2>
${activities(data, lang)}
</section>`,
    skills: `<section data-section="skills"><h2>${t.titles.skills}</h2><dl>
${skills(data, lang, role)}
</dl></section>`,
    certificates: `<section data-section="certificates"><h2>${t.titles.certificates}</h2>
${data.certificates
  .map((c) => `<div class="cert"><div class="row"><span><strong>${esc(c.name)}</strong> · ${esc(c.issuer)}</span><span class="meta">${esc(c.date)}</span></div></div>`)
  .join('\n')}
</section>`,
  }
  const order = cfg.activitiesFirst
    ? ['profile', 'education', 'activities', 'projects', 'skills', 'certificates']
    : ['profile', 'education', 'projects', 'activities', 'skills', 'certificates']
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>${esc(data.name)} · CV · ${esc(cfg.subtitle)}</title>
<style>${o.fontCss ?? ''}${CSS}</style>
</head>
<body>
${head(data, cfg.subtitle, o)}
${order.map((k) => sections[k as keyof typeof sections]).join('\n')}
</body>
</html>
`
}
