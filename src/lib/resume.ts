import type { Lang, SiteData } from '../types.ts'
import { CV_TEXT } from './cv.content.ts'
import { ICON, esc, link, projectLink, type CvOptions } from './cv.ts'
import { GROUP_LABEL, GROUP_ORDER } from './groups.ts'

// Deep teal and its pale tint, picked from the colour options. Both pass 4.5:1 contrast.
const ACCENT = '#1d5c63'
const TINT = '#e6f0f0'

const CSS = `
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html { font-family: "IBM Plex Sans Thai", "Segoe UI", "Leelawadee UI", Arial, sans-serif; color: #1c1f1f; font-size: 8.9pt; line-height: 1.36; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
:root { --accent: ${ACCENT}; --tint: ${TINT}; --line: #c9d6d6; }
body { margin: 0; }
h1, h2, h3, p, ul, dl, dd { margin: 0; }
a { color: inherit; text-decoration: none; }
.sheet { display: grid; grid-template-columns: 64mm 1fr; min-height: 297mm; }
aside { background: var(--tint); padding: 9mm 6mm 8mm; }
main { padding: 9mm 10mm 8mm 9mm; }
img.photo { display: block; width: 38mm; height: 38mm; margin: 0 auto 5mm; object-fit: cover; border-radius: 50%; }
.lab { margin: 10px 0 3px; font-size: 8.6pt; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--accent); }
html[lang="th"] .lab { letter-spacing: 0; font-size: 9.2pt; }
aside section:first-of-type .lab { margin-top: 0; }
.contact { margin: 0; padding: 0; list-style: none; font-size: 8.6pt; }
.contact li { display: flex; gap: 6px; align-items: flex-start; margin-top: 3px; overflow-wrap: anywhere; }
.contact svg { flex: none; margin-top: 2px; color: var(--accent); }
h1 { font-size: 24pt; line-height: 1.1; font-weight: 700; letter-spacing: -0.01em; }
.role { margin-top: 2px; font-size: 10.5pt; font-weight: 600; color: var(--accent); }
main .lab { padding-bottom: 2px; border-bottom: 0.75pt solid var(--line); }
.entry { margin-top: 6px; break-inside: avoid; }
.row { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
h3 { font-size: 9.2pt; font-weight: 700; }
.meta { color: #4b5556; font-size: 8.5pt; }
.sub { font-style: italic; color: #4b5556; font-size: 8.5pt; }
main ul { padding-left: 12px; margin-top: 1px; }
main a { color: var(--accent); }
dl.skills div { margin-top: 4px; }
dl.skills dt { font-weight: 700; font-size: 8.7pt; }
dl.skills dd { font-size: 8.6pt; }
.edu p { font-size: 8.6pt; }
.cert { margin-top: 4px; }
.cert .row { align-items: flex-start; }
.cert .meta { white-space: nowrap; }
`

/** The one neutral resume: layout B (sidebar), deep teal, with portrait. Built only from the site data and cv.content.ts. */
export function renderResume(data: SiteData, lang: Lang, o: CvOptions): string {
  if (o.photoSrc && !/^(data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+|[\w./-]+\.(jpe?g|png|webp))$/.test(o.photoSrc)) {
    throw new Error('photoSrc must be an image data URI or a plain relative path to a jpg, png or webp file')
  }
  const t = CV_TEXT[lang]
  const e = data.education
  // "Computer Engineering Student" (or the Thai) is the first part of any role subtitle.
  const studentLead = t.roles.devops.subtitle.split(" · ")[0]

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
  for (const c of data.contacts) if (![mail, linkedin, github].includes(c)) add(ICON.globe, link(c.href))

  const skillRows = GROUP_ORDER.map((g) => ({ g, names: data.skills.filter((s) => s.group === g).map((s) => s.name) }))
    .filter((x) => x.names.length > 0)
    .map((x) => `<div data-skill-row><dt>${esc(GROUP_LABEL[x.g])}</dt><dd>${esc(x.names.join(', '))}</dd></div>`)
    .join('')

  const projects = data.projects
    .map((p) => {
      const sub = [esc(p.stack.join(', ')), ...p.links.map(projectLink)].join(' · ')
      return `<div class="entry" data-project>
  <div class="row"><h3>${esc(t.projectNames[p.id] ?? p.name)}</h3><span class="meta">${esc(p.teamNote)}</span></div>
  <p class="sub">${sub}</p>
  <ul>${t.bullets[p.id].map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
</div>`
    })
    .join('\n')

  const activities = data.activities
    .map(
      (a) => `<div class="entry"><div class="row"><h3>${esc(a.name)}</h3>${a.result ? `<span class="meta">${esc(a.result)}</span>` : ''}</div><p>${esc(t.activityLines[a.id])}</p></div>`,
    )
    .join('\n')

  const certs = data.certificates
    .map((c) => `<div class="cert"><div class="row"><span><strong>${esc(c.name)}</strong> · ${esc(c.issuer)}</span><span class="meta">${esc(c.date)}</span></div></div>`)
    .join('\n')

  const photo = o.photoSrc ? `<img class="photo" src="${esc(o.photoSrc)}" alt="${esc(data.ui.photoAlt)}">` : ''

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>${esc(data.name)} · Resume</title>
<style>${o.fontCss ?? ''}${CSS}</style>
</head>
<body>
<div class="sheet">
<aside>
${photo}
<section data-section="contact"><h2 class="lab">${t.titles.contact}</h2><ul class="contact">${items.join('')}</ul></section>
<section data-section="skills"><h2 class="lab">${t.titles.skills}</h2><dl class="skills">${skillRows}</dl></section>
<section data-section="education" class="edu"><h2 class="lab">${t.titles.education}</h2><h3>${esc(e.degree)}</h3><p>${esc(e.school)}</p><p class="meta">${esc(e.expected)} · GPAX ${esc(e.gpax)}</p></section>
</aside>
<main>
<h1>${esc(data.name)}</h1>
<p class="role">${esc(studentLead)} · ${esc(data.role)}</p>
<section data-section="profile"><h2 class="lab">${t.titles.profile}</h2><p>${esc(t.resumeProfile)}</p></section>
<section data-section="projects"><h2 class="lab">${t.titles.projects}</h2>
${projects}
</section>
<section data-section="activities"><h2 class="lab">${t.titles.activities}</h2>
${activities}
</section>
<section data-section="certificates"><h2 class="lab">${t.titles.certificates}</h2>
${certs}
</section>
</main>
</div>
</body>
</html>
`
}
