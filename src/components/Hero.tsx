import { Fragment } from 'react'
import type { Lang, SiteData } from '../types'
import { ExternalLink } from './ExternalLink'
import { ImageSlot } from './ImageSlot'
import { OpenTo } from './OpenTo'

type Props = { data: SiteData; onLangChange?: (lang: Lang) => void }

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** The intro with the given phrases wrapped in <mark>; the text itself is unchanged. */
function Highlighted({ text, phrases }: { text: string; phrases: string[] }) {
  if (phrases.length === 0) return <>{text}</>
  const pattern = new RegExp(`(${phrases.map(escapeRegExp).join('|')})`)
  return (
    <>
      {text.split(pattern).map((part, i) =>
        phrases.includes(part) ? <mark key={i}>{part}</mark> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  )
}

export function Hero({ data, onLangChange }: Props) {
  const { ui } = data
  const nav = [
    { href: '#projects', label: ui.nav.projects },
    { href: '#skills', label: ui.nav.skills },
    { href: '#activities', label: ui.nav.activities },
    { href: '#education', label: ui.nav.education },
    { href: '#contact', label: ui.nav.contact },
  ]
  const other: Lang = data.lang === 'en' ? 'th' : 'en'

  return (
    <header className="hero" id="top">
      <nav className="topnav" aria-label={ui.nav.label}>
        <span className="brand">Fin</span>
        <ul>
          {nav.map((n) => (
            <li key={n.href}>
              <a href={n.href}>{n.label}</a>
            </li>
          ))}
          {onLangChange && (
            <li>
              <button
                type="button"
                className="lang-switch"
                lang={other}
                onClick={() => onLangChange(other)}
              >
                {ui.switchTo}
              </button>
            </li>
          )}
        </ul>
      </nav>

      <div className="hero-grid">
        <div className="hero-text">
          <h1>{data.name}</h1>
          <p className="hero-role">{data.role}</p>
          <p className="hero-tagline">{data.tagline}</p>
          <OpenTo text={data.openTo} />
          <p className="hero-headline">{data.headline}</p>
          <p className="hero-intro">
            <Highlighted text={data.intro} phrases={data.highlights} />
          </p>
          <ul className="hero-links">
            {data.resumeHref ? (
              <li>
                <a href={data.resumeHref} className="hero-resume">
                  {ui.resume.download}
                </a>
              </li>
            ) : (
              <li>
                <span className="hero-resume is-soon">{ui.resume.soon}</span>
              </li>
            )}
            {data.contacts.map((c) => (
              <li key={c.href}>
                <ExternalLink href={c.href}>{c.label}</ExternalLink>
              </li>
            ))}
          </ul>
        </div>
        <ImageSlot
          src="images/fin.jpg"
          alt={ui.photoAlt}
          waiting={ui.waiting}
          className="portrait"
        />
      </div>
    </header>
  )
}
