import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ExternalLink } from './ExternalLink'

const link = (href: string) => {
  render(<ExternalLink href={href}>go</ExternalLink>)
  return screen.getByRole('link', { name: 'go' })
}

describe('ExternalLink', () => {
  it.each(['https://github.com/x', 'certs/oic-insurtech-award-2026.pdf'])(
    'opens %s in a new tab without handing over window.opener',
    (href) => {
      const a = link(href)
      expect(a).toHaveAttribute('target', '_blank')
      expect(a).toHaveAttribute('rel', 'noopener noreferrer')
    },
  )

  it.each(['mailto:a@b.co', '#projects'])('keeps %s in the same tab', (href) => {
    const a = link(href)
    expect(a).not.toHaveAttribute('target')
    expect(a).not.toHaveAttribute('rel')
  })
})
