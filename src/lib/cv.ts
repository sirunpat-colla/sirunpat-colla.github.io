import type { Lang, SiteData, SkillGroup } from '../types.ts'
import { CV_TEXT } from './cv.content.ts'

export type CvOptions = {
  /** Where the portfolio lives; printed as a link in the header. */
  siteUrl: string
  /** An image data URI (or local path) for the optional photo. Left out by default. */
  photoSrc?: string
  /** Not stored on the site, so it is only printed when given. */
  phone?: string
}

// Kept here, not imported from groups.ts, so the CV script can run under plain Node.
const GROUP_LABEL: Record<SkillGroup, string> = {
  language: 'Languages',
  frontend: 'Frontend',
  backend: 'Backend',
  devops: 'DevOps',
  security: 'Security',
  ai: 'AI / ML',
  testing: 'Testing',
}
const GROUP_ORDER: SkillGroup[] = ['devops', 'security', 'backend', 'frontend', 'language', 'ai', 'testing']

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const shown = (href: string) => href.replace(/^mailto:/, '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

const link = (href: string, label = shown(href)) => `<a href="${esc(href)}">${esc(label)}</a>`

const CSS = `
@page { size: A4; margin: 10mm 12mm; }
* { box-sizing: border-box; }
html { font-family: "IBM Plex Sans Thai", "Segoe UI", "Leelawadee UI", Arial, sans-serif; color: #161616; font-size: 8.9pt; line-height: 1.3; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; }
a { color: inherit; text-decoration: none; }
header { display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; padding-bottom: 7px; border-bottom: 2px solid #161616; }
h1 { margin: 0; font-size: 20pt; line-height: 1.1; letter-spacing: -0.01em; }
.role { margin: 3px 0 0; font-weight: 700; color: #b8330f; }
.contact { margin: 5px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 1px 12px; font-size: 8.8pt; }
img.photo { width: 24mm; height: 30mm; object-fit: cover; flex: none; }
h2 { margin: 7px 0 2px; padding-bottom: 1px; font-size: 9.6pt; letter-spacing: 0.09em; text-transform: uppercase; border-bottom: 1px solid #bdb8ab; }
p { margin: 0; }
.entry { margin-top: 3px; break-inside: avoid; }
.row { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
h3 { margin: 0; font-size: 9.8pt; }
.meta { color: #55524a; font-size: 8.6pt; text-align: right; }
ul.points { margin: 1px 0 0; padding-left: 14px; }
ul.points li { margin: 0; padding-left: 1px; }
dl { margin: 0; display: grid; grid-template-columns: 62px 1fr; gap: 1px 8px; }
dt { font-weight: 700; }
dd { margin: 0; }
.cert { margin-top: 3px; }
`

function head(data: SiteData, o: CvOptions): string {
  const contacts = data.contacts.map((c) => `<li>${link(c.href)}</li>`)
  contacts.push(`<li>${link(o.siteUrl)}</li>`)
  if (o.phone) contacts.unshift(`<li><a href="tel:${esc(o.phone.replace(/[^\d+]/g, ''))}">${esc(o.phone)}</a></li>`)
  const photo = o.photoSrc ? `<img class="photo" src="${esc(o.photoSrc)}" alt="${esc(data.ui.photoAlt)}">` : ''
  return `<header>
  <div>
    <h1>${esc(data.name)}</h1>
    <p class="role">${esc(data.role)} · ${esc(data.openTo)}</p>
    <ul class="contact">${contacts.join('')}</ul>
  </div>
  ${photo}
</header>`
}

function projects(data: SiteData, lang: Lang): string {
  const t = CV_TEXT[lang]
  return data.projects
    .map((p) => {
      const links = p.links.map((l) => link(l.href, `${t.code}: ${shown(l.href)}`)).join(' · ')
      const items = t.bullets[p.id].map((b, i, all) => `<li>${esc(b)}${links && i === all.length - 1 ? ' ' + links : ''}</li>`)
      return `<div class="entry" data-project>
  <div class="row"><h3>${esc(p.name)}</h3><span class="meta">${esc(p.teamNote)}</span></div>
  <ul class="points">${items.join('')}</ul>
</div>`
    })
    .join('\n')
}

function skills(data: SiteData): string {
  return GROUP_ORDER.map((g) => ({ g, names: data.skills.filter((s) => s.group === g).map((s) => s.name) }))
    .filter((x) => x.names.length > 0)
    .map((x) => `<div data-skill-group style="display:contents"><dt>${GROUP_LABEL[x.g]}</dt><dd>${esc(x.names.join(', '))}</dd></div>`)
    .join('\n')
}

function activities(data: SiteData, lang: Lang): string {
  const t = CV_TEXT[lang]
  return data.activities
    .map(
      (a) => `<div class="entry">
  <div class="row"><h3>${esc(a.name)}</h3>${a.result ? `<span class="meta">${esc(a.result)}</span>` : ''}</div>
  <p>${esc(t.activityLines[a.id])}</p>
</div>`,
    )
    .join('\n')
}

/** The whole CV as one HTML document, built only from the site data and cv.content.ts. */
export function renderCv(data: SiteData, lang: Lang, o: CvOptions): string {
  if (o.photoSrc && !/^(data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+|[\w./-]+\.(jpe?g|png|webp))$/.test(o.photoSrc)) {
    throw new Error('photoSrc must be an image data URI or a plain relative path to a jpg, png or webp file')
  }
  const t = CV_TEXT[lang]
  const e = data.education
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>${esc(data.name)} · CV</title>
<style>${CSS}</style>
</head>
<body>
${head(data, o)}
<section><h2>${t.titles.profile}</h2><p>${esc(t.profile)}</p></section>
<section><h2>${t.titles.education}</h2>
  <div class="entry"><div class="row"><h3>${esc(e.school)}</h3><span class="meta">${esc(e.expected)}</span></div>
  <p>${esc(e.degree)} · GPAX ${esc(e.gpax)}</p></div>
</section>
<section><h2>${t.titles.projects}</h2>
${projects(data, lang)}
</section>
<section><h2>${t.titles.skills}</h2><dl>
${skills(data)}
</dl></section>
<section><h2>${t.titles.activities}</h2>
${activities(data, lang)}
</section>
<section><h2>${t.titles.certificates}</h2>
${data.certificates.map((c) => `<p class="cert"><strong>${esc(c.name)}</strong> · ${esc(c.issuer)} · ${esc(c.date)}</p>`).join('\n')}
</section>
</body>
</html>
`
}
