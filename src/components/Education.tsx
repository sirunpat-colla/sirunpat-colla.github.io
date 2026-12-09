import type { SiteData } from '../types'
import { CertificateLink } from './CertificateLink'
import { Section } from './Section'

export function Education({ data }: { data: SiteData }) {
  const { education, certificates } = data
  return (
    <Section id="education" number="04" title={data.ui.sections.education}>
      <div className="education">
        <h3>{education.school}</h3>
        <p>{education.degree}</p>
        <p className="education-meta">
          GPAX {education.gpax} · {education.expected}
        </p>
      </div>
      <ul className="cert-list" aria-label={data.ui.certificatesLabel}>
        {certificates.map((c) => (
          <li key={c.name}>
            <span className="cert-line">{`${c.name} · ${c.issuer} · ${c.date}`}</span>
            {c.href && <CertificateLink href={c.href} subject={c.name} ui={data.ui.certificate} />}
          </li>
        ))}
      </ul>
    </Section>
  )
}
