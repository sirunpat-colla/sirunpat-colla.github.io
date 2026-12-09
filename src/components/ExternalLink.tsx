import type { ReactNode } from 'react'

type Props = {
  href: string
  children: ReactNode
  className?: string
  'aria-label'?: string
}

/** Everything opens in a new tab except mail and in-page links, so a PDF never replaces the portfolio. */
export function ExternalLink({ href, children, className, 'aria-label': ariaLabel }: Props) {
  const staysHere = href.startsWith('mailto:') || href.startsWith('#')
  return (
    <a
      href={href}
      className={className}
      aria-label={ariaLabel}
      {...(staysHere ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
    >
      {children}
    </a>
  )
}
