import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { dataEn, dataTh as data } from '../data'
import { GROUP_LABEL } from '../lib/groups'
import { SkillMap } from './SkillMap'

const line = (c: HTMLElement, source: string, skill: string) =>
  c.querySelector(`path[data-source="${source}"][data-skill="${skill}"]`)

const sourceName = (id: string) => [...data.projects, ...data.activities].find((s) => s.id === id)!.name
const mapped = data.skills.filter((s) => !s.selfTaught)
// The accessible name starts with the visible number (WCAG 2.5.3 label in name).
const openLabel = (name: string) => {
  const s = data.skills.find((x) => x.name === name)!
  return `${s.sources.length} งาน: ดูงานที่ใช้ ${name}`
}

describe('SkillMap: frame and toggle', () => {
  it('has the section heading', () => {
    render(<SkillMap data={data} />)
    expect(screen.getByRole('heading', { level: 2, name: /ทักษะ/ })).toBeInTheDocument()
  })

  it('starts in Index view with a pressed Index button and an unpressed Graph button', () => {
    render(<SkillMap data={data} />)
    expect(screen.getByRole('button', { name: 'Index' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Graph' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('switches to Graph and back, showing only one view at a time', async () => {
    const { container } = render(<SkillMap data={data} />)
    const user = userEvent.setup()
    expect(container.querySelector('svg')).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Graph' }))
    expect(screen.getByRole('button', { name: 'Graph' })).toHaveAttribute('aria-pressed', 'true')
    expect(container.querySelector('svg')).not.toBeNull()
    expect(screen.queryByRole('heading', { level: 3, name: GROUP_LABEL.devops })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Index' }))
    expect(container.querySelector('svg')).toBeNull()
  })
})

describe('SkillMap: Index view', () => {
  it('has one card per skill group that has skills, titled with the group label', () => {
    render(<SkillMap data={data} />)
    const groups = new Set(mapped.map((s) => s.group))
    for (const g of groups) {
      expect(screen.getByRole('heading', { level: 3, name: new RegExp(GROUP_LABEL[g]) })).toBeInTheDocument()
    }
  })

  it('shows for every skill the number of projects that use it', () => {
    render(<SkillMap data={data} />)
    for (const s of mapped) {
      const btn = screen.getByRole('button', { name: openLabel(s.name) })
      expect(btn).toHaveTextContent(String(s.sources.length))
    }
  })

  it('reveals the projects of a skill when its count is pressed, and hides them again', async () => {
    render(<SkillMap data={data} />)
    const user = userEvent.setup()
    const btn = screen.getByRole('button', { name: openLabel('Docker + Docker Compose') })
    expect(btn).toHaveAttribute('aria-expanded', 'false')

    await user.click(btn)
    expect(btn).toHaveAttribute('aria-expanded', 'true')
    const panel = document.getElementById(btn.getAttribute('aria-controls')!)!
    expect(panel).toHaveTextContent('SignLearn')

    await user.click(btn)
    expect(btn).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById(btn.getAttribute('aria-controls')!)).toBeNull()
  })

  it('names every source of a skill in its panel', async () => {
    render(<SkillMap data={data} />)
    const user = userEvent.setup()
    const s = mapped.find((x) => x.sources.length > 1)!
    await user.click(screen.getByRole('button', { name: openLabel(s.name) }))
    const btn = screen.getByRole('button', { name: openLabel(s.name) })
    const panel = document.getElementById(btn.getAttribute('aria-controls')!)!
    for (const id of s.sources) expect(panel).toHaveTextContent(sourceName(id))
  })

  it('works with the keyboard: Enter opens and Space closes a skill panel', async () => {
    render(<SkillMap data={data} />)
    const user = userEvent.setup()
    const btn = screen.getByRole('button', { name: openLabel('PHP') })
    btn.focus()
    await user.keyboard('{Enter}')
    expect(btn).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard(' ')
    expect(btn).toHaveAttribute('aria-expanded', 'false')
  })

  const cardOf = (group: keyof typeof GROUP_LABEL) =>
    screen.getByRole('heading', { level: 3, name: new RegExp(GROUP_LABEL[group]) }).closest('section')!

  it('lists Linux and Bash in the DevOps card and Burp Suite in the Security card', () => {
    render(<SkillMap data={data} />)
    expect(cardOf('devops')).toHaveTextContent('Linux')
    expect(cardOf('devops')).toHaveTextContent('Bash')
    expect(cardOf('security')).toHaveTextContent('Burp Suite')
  })

  it('shows self-taught skills with a tag and no number or button', () => {
    render(<SkillMap data={data} />)
    for (const name of ['Linux', 'Bash', 'Burp Suite']) {
      const row = screen.getByText(name).closest('li')!
      expect(within(row).queryByRole('button')).toBeNull()
      expect(row).toHaveTextContent(data.ui.skills.selfTaught)
      expect(row.textContent).not.toMatch(/\d/)
    }
  })

  it('has no separate self-taught card any more', () => {
    render(<SkillMap data={data} />)
    expect(screen.queryByRole('region', { name: 'เรียนรู้เอง' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'เรียนรู้เอง' })).toBeNull()
  })

  it('counts self-taught skills in the card total', () => {
    render(<SkillMap data={data} />)
    const total = data.skills.filter((s) => s.group === 'devops').length
    expect(cardOf('devops').querySelector('.skill-card-count')).toHaveTextContent(String(total))
  })

  it('writes the same card layout in English', () => {
    render(<SkillMap data={dataEn} />)
    expect(screen.getByRole('heading', { level: 2, name: /Skills/ })).toBeInTheDocument()
    const s = dataEn.skills.find((x) => x.id === 'docker')!
    expect(screen.getByRole('button', { name: dataEn.ui.skills.open(s.sources.length, s.name) })).toBeInTheDocument()
  })
})

describe('SkillMap: Graph view', () => {
  const openGraph = async () => {
    const utils = render(<SkillMap data={data} />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Graph' }))
    return { ...utils, user }
  }

  it('highlights only the lines of the project that is pressed', async () => {
    const { container, user } = await openGraph()
    const btn = screen.getByRole('button', { name: 'SignLearn' })
    expect(btn).toHaveAttribute('aria-pressed', 'false')
    await user.click(btn)
    expect(btn).toHaveAttribute('aria-pressed', 'true')
    expect(line(container, 'signlearn', 'docker')).toHaveAttribute('data-active', 'true')
    expect(line(container, 'tablenow', 'php')).toHaveAttribute('data-active', 'false')
  })

  it('works with the keyboard: Enter selects and Space deselects', async () => {
    const { container, user } = await openGraph()
    const btn = screen.getByRole('button', { name: 'TableNow' })
    btn.focus()
    await user.keyboard('{Enter}')
    expect(line(container, 'tablenow', 'php')).toHaveAttribute('data-active', 'true')
    await user.keyboard(' ')
    expect(btn).toHaveAttribute('aria-pressed', 'false')
    expect(container.querySelector('path[data-active="true"]')).toBeNull()
  })

  it('selecting another project replaces the previous selection', async () => {
    const { container, user } = await openGraph()
    await user.click(screen.getByRole('button', { name: 'SignLearn' }))
    await user.click(screen.getByRole('button', { name: 'TableNow' }))
    expect(screen.getByRole('button', { name: 'SignLearn' })).toHaveAttribute('aria-pressed', 'false')
    expect(line(container, 'signlearn', 'docker')).toHaveAttribute('data-active', 'false')
  })

  it('shows each non-self-taught skill exactly once and no self-taught skill', async () => {
    const { container } = await openGraph()
    const labels = [...container.querySelectorAll('[data-skill-label]')].map((e) => e.getAttribute('data-skill-label'))
    expect(labels.sort()).toEqual(mapped.map((s) => s.id).sort())
    for (const id of ['linux', 'bash', 'burp-suite']) {
      expect(container.querySelector(`path[data-skill="${id}"]`)).toBeNull()
    }
  })

  it('uses short names on the project buttons so long titles do not overflow', async () => {
    await openGraph()
    expect(screen.getByRole('button', { name: 'OIC InsurTech' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Storm Tiger CTF' })).toBeInTheDocument()
    const graph = screen.getByTestId('skill-graph')
    for (const b of within(graph).getAllByRole('button')) {
      expect((b.textContent ?? '').length).toBeLessThanOrEqual(22)
    }
  })

  it('hides the decorative lines from assistive technology', async () => {
    const { container } = await openGraph()
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})
