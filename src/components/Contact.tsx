import type { SiteData } from '../types'
import { ExternalLink } from './ExternalLink'
import { Section } from './Section'

export function Contact({ data }: { data: SiteData }) {
  const mail = data.contacts.find((c) => c.href.startsWith('mailto:'))
  const others = data.contacts.filter((c) => c !== mail)
  return (
    <Section id="contact" number="06" title="ติดต่อ">
      <p className="contact-lead">ติดต่อผมได้ทางอีเมลหรือช่องทางด้านล่าง</p>
      {mail && (
        <p className="contact-mail">
          <ExternalLink href={mail.href}>{mail.href.replace('mailto:', '')}</ExternalLink>
        </p>
      )}
      <ul className="contact-links">
        {others.map((c) => (
          <li key={c.href}>
            <ExternalLink href={c.href}>{c.label}</ExternalLink>
          </li>
        ))}
      </ul>
    </Section>
  )
}
