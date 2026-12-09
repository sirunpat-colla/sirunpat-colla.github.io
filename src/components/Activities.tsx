import type { CSSProperties } from 'react'
import type { SiteData } from '../types'
import { CertificateLink } from './CertificateLink'
import { ExternalLink } from './ExternalLink'
import { Highlighted } from './Highlighted'
import { Section } from './Section'

export function Activities({ data }: { data: SiteData }) {
  return (
    <Section id="activities" number="03" title={data.ui.sections.activities}>
      <ul className="activity-list">
        {data.activities.map((a, i) => (
          <li key={a.id} id={`activity-${a.id}`} className="activity" style={{ '--i': i } as CSSProperties}>
            <h3>{a.name}</h3>
            {a.result && <p className="activity-result stamp">{a.result}</p>}
            <p>
              <Highlighted text={a.summary} phrases={a.highlights} />
            </p>
            {a.links.map((l) => (
              <ExternalLink key={l.href} href={l.href}>
                {l.label}
              </ExternalLink>
            ))}
            {a.certificate && (
              <CertificateLink href={a.certificate} subject={a.name} ui={data.ui.certificate} />
            )}
          </li>
        ))}
      </ul>
    </Section>
  )
}
