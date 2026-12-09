import type { ReactNode } from 'react'

type Props = { href: string; children: ReactNode; className?: string }

/** https links open in a new tab; mailto links stay in place. */
export function ExternalLink({ href, children, className }: Props) {
  const external = href.startsWith('https://')
  return (
    <a
      href={href}
      className={className}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  )
}
