import type { SiteData } from '../types'
import { Section } from './Section'

export function Education({ data }: { data: SiteData }) {
  const { education, certificates } = data
  return (
    <Section id="education" number="05" title="การศึกษาและใบเซอร์">
      <div className="education">
        <h3>{education.school}</h3>
        <p>{education.degree}</p>
        <p className="education-meta">
          GPAX {education.gpax} · {education.expected}
        </p>
      </div>
      <ul className="cert-list" aria-label="ใบเซอร์">
        {certificates.map((c) => (
          <li key={c.name}>{`${c.name} · ${c.issuer} · ${c.date}`}</li>
        ))}
      </ul>
    </Section>
  )
}
