import { useEffect, useRef, useState } from 'react'
import type { SiteData } from '../types'
import { ExternalLink } from './ExternalLink'
import { OpenTo } from './OpenTo'
import { Section } from './Section'

/** "https://github.com/x/" -> "github.com/x", "mailto:a@b.c" -> "a@b.c" */
const readable = (href: string) =>
  href
    .replace(/^mailto:/, '')
    .replace(/^https?:\/\/(www\.)?/, '')
    .replace(/\/$/, '')

export function Contact({ data }: { data: SiteData }) {
  const { ui } = data
  const mail = data.contacts.find((c) => c.href.startsWith('mailto:'))
  const email = mail?.href.replace('mailto:', '')
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const canCopy = typeof navigator !== 'undefined' && !!navigator.clipboard

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    if (!email) return
    try {
      await navigator.clipboard.writeText(email)
    } catch {
      return // Refused (permissions, insecure page): do not say it worked.
    }
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Section id="contact" number="05" title={ui.sections.contact}>
      <div className="contact-grid">
        <div className="contact-main">
          <p className="contact-headline">{ui.contact.headline}</p>
          <p className="contact-lead">{ui.contactLead}</p>
          <OpenTo text={data.openTo} />
          {email && canCopy && (
            <button type="button" className="copy-btn" onClick={copy} aria-live="polite">
              {copied ? ui.contact.copied : ui.contact.copy}
            </button>
          )}
        </div>

        <ul className="contact-rows" aria-label={ui.contact.listLabel}>
          {data.contacts.map((c) => (
            <li key={c.href}>
              <ExternalLink href={c.href}>
                <span className="row-label">{c.label}</span>
                <span className="row-value">{readable(c.href)}</span>
                <span className="row-arrow" aria-hidden="true">
                  →
                </span>
              </ExternalLink>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
