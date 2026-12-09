import type { SiteData } from '../types'
import { ExternalLink } from './ExternalLink'
import { ImageSlot } from './ImageSlot'

const NAV = [
  { href: '#projects', label: 'งาน' },
  { href: '#skills', label: 'ทักษะ' },
  { href: '#activities', label: 'กิจกรรม' },
  { href: '#education', label: 'การศึกษา' },
  { href: '#contact', label: 'ติดต่อ' },
]

export function Hero({ data }: { data: SiteData }) {
  return (
    <header className="hero" id="top">
      <nav className="topnav" aria-label="เมนูหลัก">
        <span className="brand">Fin</span>
        <ul>
          {NAV.map((n) => (
            <li key={n.href}>
              <a href={n.href}>{n.label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="hero-grid">
        <div className="hero-text">
          <p className="hero-name">{data.name}</p>
          <h1>{data.headline}</h1>
          <p className="hero-tagline">{data.tagline}</p>
          <p className="hero-intro">{data.intro}</p>
          <ul className="hero-links">
            {data.resumeHref ? (
              <li>
                <a href={data.resumeHref} className="hero-resume">
                  ดาวน์โหลด Resume
                </a>
              </li>
            ) : (
              <li>
                <span className="hero-resume is-soon">Resume (เร็ว ๆ นี้)</span>
              </li>
            )}
            {data.contacts.map((c) => (
              <li key={c.href}>
                <ExternalLink href={c.href}>{c.label}</ExternalLink>
              </li>
            ))}
          </ul>
        </div>
        <ImageSlot src="images/fin.jpg" alt="รูปถ่ายของฟิน" className="portrait" />
      </div>
    </header>
  )
}
