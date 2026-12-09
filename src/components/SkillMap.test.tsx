import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { data } from '../data'
import { SkillMap } from './SkillMap'

const line = (c: HTMLElement, source: string, skill: string) =>
  c.querySelector(`path[data-source="${source}"][data-skill="${skill}"]`)

describe('SkillMap', () => {
  it('has the section heading', () => {
    render(<SkillMap data={data} />)
    expect(screen.getByRole('heading', { level: 2, name: /แผนผังทักษะ/ })).toBeInTheDocument()
  })

  it('highlights only the lines of the project that is pressed', async () => {
    const { container } = render(<SkillMap data={data} />)
    const user = userEvent.setup()
    const btn = screen.getByRole('button', { name: 'SignLearn' })
    expect(btn).toHaveAttribute('aria-pressed', 'false')

    await user.click(btn)

    expect(btn).toHaveAttribute('aria-pressed', 'true')
    expect(line(container, 'signlearn', 'docker')).toHaveAttribute('data-active', 'true')
    expect(line(container, 'tablenow', 'php')).toHaveAttribute('data-active', 'false')
  })

  it('works with the keyboard alone: Enter selects and Space deselects', async () => {
    const { container } = render(<SkillMap data={data} />)
    const user = userEvent.setup()
    const btn = screen.getByRole('button', { name: 'TableNow' })
    btn.focus()

    await user.keyboard('{Enter}')
    expect(btn).toHaveAttribute('aria-pressed', 'true')
    expect(line(container, 'tablenow', 'php')).toHaveAttribute('data-active', 'true')

    await user.keyboard(' ')
    expect(btn).toHaveAttribute('aria-pressed', 'false')
    expect(container.querySelector('path[data-active="true"]')).toBeNull()
  })

  it('selecting another project replaces the previous selection', async () => {
    const { container } = render(<SkillMap data={data} />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'SignLearn' }))
    await user.click(screen.getByRole('button', { name: 'TableNow' }))
    expect(screen.getByRole('button', { name: 'SignLearn' })).toHaveAttribute('aria-pressed', 'false')
    expect(line(container, 'signlearn', 'docker')).toHaveAttribute('data-active', 'false')
  })

  it('has a text list that names every skill under each source it came from', () => {
    render(<SkillMap data={data} />)
    const list = screen.getByRole('list', { name: 'ทักษะแยกตามโปรเจกต์' })
    const sources = [...data.projects, ...data.activities]
    for (const skill of data.skills.filter((s) => !s.selfTaught)) {
      for (const sourceId of skill.sources) {
        const name = sources.find((s) => s.id === sourceId)!.name
        const item = within(list)
          .getAllByRole('listitem')
          .find((li) => li.querySelector('strong')?.textContent === name)!
        expect(item, `${name} should list ${skill.name}`).toHaveTextContent(skill.name)
      }
    }
  })

  it('puts Linux, Bash and Burp Suite in a separate self-taught group with no lines', () => {
    const { container } = render(<SkillMap data={data} />)
    const group = screen.getByRole('region', { name: 'เรียนรู้เอง' })
    for (const name of ['Linux', 'Bash', 'Burp Suite']) {
      expect(group).toHaveTextContent(name)
    }
    for (const id of ['linux', 'bash', 'burp-suite']) {
      expect(container.querySelector(`path[data-skill="${id}"]`)).toBeNull()
    }
  })

  it('shows each non-self-taught skill exactly once in the graph', () => {
    const { container } = render(<SkillMap data={data} />)
    const labels = [...container.querySelectorAll('[data-skill-label]')].map((e) =>
      e.getAttribute('data-skill-label'),
    )
    const expected = data.skills.filter((s) => !s.selfTaught).map((s) => s.id)
    expect(labels.sort()).toEqual([...expected].sort())
  })

  it('uses the short name on map buttons so long titles do not overflow', () => {
    render(<SkillMap data={data} />)
    expect(screen.getByRole('button', { name: 'OIC InsurTech' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Storm Tiger CTF' })).toBeInTheDocument()
    for (const b of screen.getAllByRole('button')) {
      expect((b.textContent ?? '').length).toBeLessThanOrEqual(22)
    }
  })

  it('hides the decorative lines from assistive technology', () => {
    const { container } = render(<SkillMap data={data} />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})
