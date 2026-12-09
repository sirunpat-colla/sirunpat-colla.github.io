import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { dataEn, dataTh as data } from '../data'
import { GROUP_LABEL } from '../lib/groups'
import { SkillMap } from './SkillMap'

const line = (c: HTMLElement, source: string, skill: string) =>
  c.querySelector(`path[data-source="${source}"][data-skill="${skill}"]`)

const all = [...data.projects, ...data.activities]
const sourceName = (id: string) => all.find((s) => s.id === id)!.name
const mapped = data.skills.filter((s) => !s.selfTaught)
const skill = (id: string) => data.skills.find((s) => s.id === id)!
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
    expect(container.querySelector('.sg-lines')).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Graph' }))
    expect(screen.getByRole('button', { name: 'Graph' })).toHaveAttribute('aria-pressed', 'true')
    expect(container.querySelector('.sg-lines')).not.toBeNull()
    expect(screen.queryByRole('heading', { level: 3, name: GROUP_LABEL.devops })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Index' }))
    expect(container.querySelector('.sg-lines')).toBeNull()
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

  it('puts an icon beside every skill name', () => {
    const { container } = render(<SkillMap data={data} />)
    const rows = container.querySelectorAll('.skill-row')
    expect(rows).toHaveLength(data.skills.length)
    for (const row of rows) expect(row.querySelector('.skill-icon svg'), row.textContent ?? '').not.toBeNull()
  })

  it('reveals an explanation when a count is pressed, and hides it again', async () => {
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

  it('explains a skill like a small card: title, how many works, a card per source and a link to the work', async () => {
    render(<SkillMap data={data} />)
    const user = userEvent.setup()
    const s = skill('pose-estimation')
    await user.click(screen.getByRole('button', { name: openLabel(s.name) }))
    const panel = document.getElementById('skill-panel-pose-estimation')!
    expect(panel).toHaveTextContent(s.name)
    expect(panel).toHaveTextContent(data.ui.skills.usedIn(s.sources.length))
    for (const id of s.sources) {
      const link = within(panel).getByRole('link', { name: sourceName(id) })
      expect(link).toHaveAttribute('href', { tendonix: '#project-tendonix', 'oic-insurtech': '#activity-oic-insurtech' }[id])
      expect(panel).toHaveTextContent(s.usage![id])
    }
    expect(within(panel).getByRole('link', { name: data.ui.skills.seeWork })).toHaveAttribute('href', '#projects')
  })

  it('leaves a source card without a description when the site does not say how the skill was used', async () => {
    render(<SkillMap data={data} />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: openLabel('Docker + Docker Compose') }))
    const panel = document.getElementById('skill-panel-docker')!
    expect(skill('docker').usage?.signlearn).toBeUndefined()
    expect(within(panel).getByRole('link', { name: 'SignLearn' }).closest('li')!.querySelectorAll('p')).toHaveLength(0)
  })

  it('sends a skill that only came from activities to the Activities section', async () => {
    render(<SkillMap data={data} />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: openLabel('Wireshark') }))
    const panel = document.getElementById('skill-panel-wireshark')!
    expect(within(panel).getByRole('link', { name: data.ui.skills.seeActivities })).toHaveAttribute('href', '#activities')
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

  it('shows self-taught skills as a plain row: icon and name, no tag, no number, no button', () => {
    render(<SkillMap data={data} />)
    for (const name of ['Linux', 'Bash', 'Burp Suite']) {
      const row = screen.getByText(name).closest('.skill-row')!
      expect(within(row as HTMLElement).queryByRole('button')).toBeNull()
      expect(row.textContent).toBe(name)
      expect(row.querySelector('.skill-icon')).not.toBeNull()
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
  const openGraph = async (d = data) => {
    const utils = render(<SkillMap data={d} />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Graph' }))
    const graph = screen.getByTestId('skill-graph')
    const detail = screen.getByRole('region', { name: d.ui.skills.detail })
    return { ...utils, user, graph, detail }
  }

  it('lists every skill that has a source on the left, once, with an icon, a group shape and its count', async () => {
    const { graph } = await openGraph()
    const items = [...graph.querySelectorAll('.sg-skills > li[data-skill-label]')]
    expect(items.map((e) => e.getAttribute('data-skill-label')).sort()).toEqual(mapped.map((s) => s.id).sort())
    for (const li of items) {
      const id = li.getAttribute('data-skill-label')!
      expect(li.querySelector('button .skill-icon svg'), id).not.toBeNull()
      expect(li.querySelector('button .group-mark'), id).toHaveAttribute('data-group', skill(id).group)
      expect(li.querySelector('.sg-count')).toHaveTextContent(String(skill(id).sources.length))
    }
    for (const id of ['linux', 'bash', 'burp-suite']) {
      expect(graph.querySelector(`[data-skill-label="${id}"]`)).toBeNull()
      expect(graph.querySelector(`path[data-skill="${id}"]`)).toBeNull()
    }
  })

  it('names a skill button by the skill alone; the count and shape are decoration', async () => {
    await openGraph()
    expect(screen.getByRole('button', { name: 'PyTorch' })).toBeInTheDocument()
  })

  it('draws one line per skill and source pair', async () => {
    const { graph } = await openGraph()
    const pairs = mapped.reduce((n, s) => n + s.sources.length, 0)
    expect(graph.querySelectorAll('path[data-source][data-skill]')).toHaveLength(pairs)
  })

  it('asks for a first choice until something is pressed', async () => {
    const { detail } = await openGraph()
    expect(detail).toHaveTextContent(data.ui.skills.graphLead)
    expect(screen.getByTestId('skill-graph').querySelector('[aria-pressed="true"]')).toBeNull()
  })

  it('pressing a skill highlights its lines, its sources and dims the rest, and explains it', async () => {
    const { container, graph, detail, user } = await openGraph()
    const btn = screen.getByRole('button', { name: 'PyTorch' })
    expect(btn).toHaveAttribute('aria-pressed', 'false')
    await user.click(btn)
    expect(btn).toHaveAttribute('aria-pressed', 'true')
    expect(line(container, 'ai-lucent', 'pytorch')).toHaveAttribute('data-active', 'true')
    expect(line(container, 'ai-lucent', 'gradcam')).toHaveAttribute('data-active', 'false')

    const lit = [...graph.querySelectorAll('.sg-sources li.is-active')].map((e) => e.textContent)
    expect(lit).toEqual(['AI Lucent'])
    expect(graph.querySelector('.sg-sources li.is-dim')).not.toBeNull()

    expect(detail).toHaveTextContent('PyTorch')
    expect(detail).toHaveTextContent(data.ui.skills.usedIn(1))
    expect(within(detail).getByRole('link', { name: 'AI Lucent' })).toHaveAttribute('href', '#project-ai-lucent')
    expect(detail).toHaveTextContent(skill('pytorch').usage!['ai-lucent'])
  })

  it('pressing a skill with several sources lists a card for each', async () => {
    const { detail, user } = await openGraph()
    await user.click(screen.getByRole('button', { name: 'SQL' }))
    for (const id of skill('sql').sources) {
      expect(within(detail).getByRole('link', { name: sourceName(id) })).toBeInTheDocument()
    }
    expect(detail).toHaveTextContent(data.ui.skills.usedIn(skill('sql').sources.length))
  })

  it('pressing a project highlights its lines and lists the skills it used', async () => {
    const { container, detail, user, graph } = await openGraph()
    const btn = screen.getByRole('button', { name: 'SignLearn' })
    expect(btn).toHaveAttribute('aria-pressed', 'false')
    await user.click(btn)
    expect(btn).toHaveAttribute('aria-pressed', 'true')
    expect(line(container, 'signlearn', 'docker')).toHaveAttribute('data-active', 'true')
    expect(line(container, 'tablenow', 'php')).toHaveAttribute('data-active', 'false')

    const used = mapped.filter((s) => s.sources.includes('signlearn'))
    expect(detail).toHaveTextContent('SignLearn')
    expect(detail).toHaveTextContent(data.ui.skills.uses(used.length))
    for (const s of used) expect(detail).toHaveTextContent(s.name)
    expect(graph.querySelectorAll('.sg-skills li.is-active')).toHaveLength(used.length)
    expect(within(detail).getByRole('link', { name: data.ui.skills.seeWork })).toHaveAttribute('href', '#project-signlearn')
  })

  it('shows the note of a skill on the project card that uses it', async () => {
    const { detail, user } = await openGraph()
    await user.click(screen.getByRole('button', { name: 'Tendonix' }))
    expect(detail).toHaveTextContent(skill('pose-estimation').usage!.tendonix)
  })

  it('works with the keyboard: Enter selects and Space deselects', async () => {
    const { container, user, detail } = await openGraph()
    const btn = screen.getByRole('button', { name: 'TableNow' })
    btn.focus()
    await user.keyboard('{Enter}')
    expect(line(container, 'tablenow', 'php')).toHaveAttribute('data-active', 'true')
    await user.keyboard(' ')
    expect(btn).toHaveAttribute('aria-pressed', 'false')
    expect(container.querySelector('path[data-active="true"]')).toBeNull()
    expect(detail).toHaveTextContent(data.ui.skills.graphLead)
  })

  it('selecting something else replaces the previous selection, whether skill or project', async () => {
    const { container, user } = await openGraph()
    await user.click(screen.getByRole('button', { name: 'SignLearn' }))
    await user.click(screen.getByRole('button', { name: 'PyTorch' }))
    expect(screen.getByRole('button', { name: 'SignLearn' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'PyTorch' })).toHaveAttribute('aria-pressed', 'true')
    expect(line(container, 'signlearn', 'docker')).toHaveAttribute('data-active', 'false')
    expect(container.querySelectorAll('path[data-active="true"]')).toHaveLength(1)
  })

  it('uses short names on the project buttons so long titles do not overflow', async () => {
    const { graph } = await openGraph()
    expect(screen.getByRole('button', { name: 'OIC InsurTech' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Storm Tiger CTF' })).toBeInTheDocument()
    for (const b of graph.querySelectorAll('.sg-source')) {
      expect((b.textContent ?? '').length).toBeLessThanOrEqual(22)
    }
  })

  it('hides the decorative lines from assistive technology', async () => {
    const { graph } = await openGraph()
    expect(graph.querySelector('svg.sg-lines')).toHaveAttribute('aria-hidden', 'true')
  })

  it('explains the same way in English', async () => {
    const { user, detail } = await openGraph(dataEn)
    await user.click(screen.getByRole('button', { name: 'PyTorch' }))
    expect(detail).toHaveTextContent(dataEn.ui.skills.usedIn(1))
    expect(detail).toHaveTextContent(dataEn.skills.find((s) => s.id === 'pytorch')!.usage!['ai-lucent'])
  })
})

describe('SkillMap: closing the Graph details', () => {
  const open = async (d = data) => {
    render(<SkillMap data={d} />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Graph' }))
    return { user, detail: screen.getByRole('region', { name: d.ui.skills.detail }) }
  }

  it('has no close button until something is selected', async () => {
    const { detail } = await open()
    expect(within(detail).queryByRole('button', { name: data.ui.skills.close })).toBeNull()
  })

  it('closes the details of a project: nothing stays selected and the lines go back to normal', async () => {
    const { user, detail } = await open()
    await user.click(screen.getByRole('button', { name: 'AI Lucent' }))
    await user.click(within(detail).getByRole('button', { name: data.ui.skills.close }))
    expect(screen.getByRole('button', { name: 'AI Lucent' })).toHaveAttribute('aria-pressed', 'false')
    expect(document.querySelector('path[data-active="true"]')).toBeNull()
    expect(document.querySelector('.is-dim')).toBeNull()
    expect(detail).toHaveTextContent(data.ui.skills.graphLead)
  })

  it('closes the details of a skill, and puts the focus back on the button that was pressed', async () => {
    const { user, detail } = await open()
    await user.click(screen.getByRole('button', { name: 'PyTorch' }))
    await user.click(within(detail).getByRole('button', { name: data.ui.skills.close }))
    expect(screen.getByRole('button', { name: 'PyTorch' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'PyTorch' })).toHaveFocus()
  })

  it('closes with the keyboard', async () => {
    const { user, detail } = await open()
    await user.click(screen.getByRole('button', { name: 'TableNow' }))
    within(detail).getByRole('button', { name: data.ui.skills.close }).focus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('button', { name: 'TableNow' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('labels the button in Thai and English', () => {
    expect(data.ui.skills.close).toBe('ปิด')
    expect(dataEn.ui.skills.close).toBe('Close')
  })
})
