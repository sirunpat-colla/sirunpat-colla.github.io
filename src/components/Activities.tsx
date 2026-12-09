import type { SiteData } from '../types'
import { ExternalLink } from './ExternalLink'
import { Section } from './Section'

export function Activities({ data }: { data: SiteData }) {
  return (
    <Section id="activities" number="03" title="กิจกรรมและงานแข่ง">
      <ul className="activity-list">
        {data.activities.map((a) => (
          <li key={a.id} className="activity">
            <h3>{a.name}</h3>
            {a.result && <p className="activity-result">{a.result}</p>}
            <p>{a.summary}</p>
            {a.links.map((l) => (
              <ExternalLink key={l.href} href={l.href}>
                {l.label}
              </ExternalLink>
            ))}
          </li>
        ))}
      </ul>
    </Section>
  )
}
