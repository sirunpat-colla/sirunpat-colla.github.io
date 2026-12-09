import type { Ui } from '../types'
import { ExternalLink } from './ExternalLink'

type Props = { href: string; subject: string; ui: Ui['certificate'] }

/** "View certificate" for one activity or certificate; the subject keeps each link's name unique. */
export function CertificateLink({ href, subject, ui }: Props) {
  return (
    <ExternalLink href={href} className="cert-link" aria-label={ui.label(subject)}>
      {ui.view}
    </ExternalLink>
  )
}
