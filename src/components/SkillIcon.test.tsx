import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { content } from '../content'
import { SkillIcon } from './SkillIcon'

const ids = content.en.skills.map((s) => s.id)

describe('SkillIcon', () => {
  it.each(ids)('has an icon for the skill "%s"', (id) => {
    const { container } = render(<SkillIcon id={id} />)
    const svg = container.querySelector('.skill-icon svg')
    expect(svg, `no icon for ${id}: add it to src/lib/skillIcons.ts`).not.toBeNull()
    expect(svg!.querySelector('path, rect, circle, ellipse')).not.toBeNull()
  })

  it('is decorative: hidden from assistive technology, because the name is always beside it', () => {
    const { container } = render(<SkillIcon id="react" />)
    expect(container.querySelector('.skill-icon')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('.skill-icon svg')).toHaveAttribute('focusable', 'false')
  })

  it('draws brand logos filled in their brand colour and line icons as strokes', () => {
    const brand = render(<SkillIcon id="docker" />).container.querySelector('.skill-icon svg')!
    expect(brand.querySelector('path')).toHaveAttribute('fill', '#6172FF')
    const line = render(<SkillIcon id="password-hashing" />).container.querySelector('.skill-icon svg')!
    expect(line.getAttribute('fill')).toBe('none')
    expect(line.getAttribute('stroke')).toBe('currentColor')
  })

  it('renders nothing for a skill it does not know', () => {
    const { container } = render(<SkillIcon id="nope" />)
    expect(container.querySelector('.skill-icon')).toBeNull()
  })

  it('does not load anything from another site', () => {
    const { container } = render(<SkillIcon id="react" />)
    expect(container.innerHTML).not.toMatch(/https?:\/\/(?!www\.w3\.org)/)
  })
})
