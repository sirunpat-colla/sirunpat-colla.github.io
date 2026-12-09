import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '../App'
import { BuildStamp } from './BuildStamp'

const { commit, subject, date } = __BUILD__

describe('BuildStamp', () => {
  it('reads like the output of git log for the commit the site was built from', () => {
    const { container } = render(<BuildStamp />)
    const el = container.querySelector('.build-stamp')!
    expect(el.textContent).toBe(`$ git log -1 --oneline ${commit} ${subject} (${date})`)
    expect(commit).toMatch(/^[0-9a-f]{7,}$/)
    expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('tells the typing animation how many characters to reveal', () => {
    const { container } = render(<BuildStamp />)
    const el = container.querySelector<HTMLElement>('.build-stamp')!
    expect(el.style.getPropertyValue('--len')).toBe(String(el.textContent!.length))
  })

  it('sits in the footer of the page', () => {
    const { container } = render(<App />)
    expect(container.querySelector('footer .build-stamp')).not.toBeNull()
  })
})
