import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { dataTh as data } from '../data'
import { Projects } from './Projects'

describe('Projects', () => {
  it('has the section heading', () => {
    render(<Projects data={data} />)
    expect(screen.getByRole('heading', { level: 2, name: /งานที่ผมภูมิใจ/ })).toBeInTheDocument()
  })

  it('shows every project with its name, team note and repo link', () => {
    render(<Projects data={data} />)
    for (const p of data.projects) {
      const heading = screen.getByRole('heading', { level: 3, name: p.name })
      const box = heading.closest('article, li') as HTMLElement
      expect(within(box).getByText(p.teamNote, { exact: false })).toBeInTheDocument()
      // This website has no repository link until its GitHub repo exists.
      for (const link of p.links) {
        expect(within(box).getByRole('link', { name: link.label })).toHaveAttribute('href', link.href)
      }
    }
  })

  it('links the four course and team projects to their repositories', () => {
    for (const p of data.projects.filter((x) => x.id !== 'portfolio-site')) {
      expect(p.links.length, p.name).toBeGreaterThan(0)
    }
  })

  it('shows exactly one featured project, SignLearn, and it comes first', () => {
    render(<Projects data={data} />)
    const featured = screen.getAllByRole('article')
    expect(featured).toHaveLength(1)
    expect(within(featured[0]).getByRole('heading', { name: 'SignLearn' })).toBeInTheDocument()
    const headings = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(headings[0]).toBe('SignLearn')
  })

  it('gives the featured project an image and the short rows none', () => {
    render(<Projects data={data} />)
    const featured = screen.getByRole('article')
    expect(within(featured).getByRole('img')).toBeInTheDocument()
    const rows = screen.getAllByRole('listitem')
    expect(rows).toHaveLength(data.projects.length - 1)
    for (const row of rows) expect(within(row).queryByRole('img')).toBeNull()
  })

  it('swaps a missing featured image for the waiting box', () => {
    render(<Projects data={data} />)
    const featured = screen.getByRole('article')
    fireEvent.error(within(featured).getByRole('img'))
    expect(within(featured).queryByRole('img')).toBeNull()
    expect(within(featured).getByText(/รอรูปจริง/)).toBeInTheDocument()
  })

  it('lists the stack of each project', () => {
    render(<Projects data={data} />)
    expect(screen.getAllByText(/Docker Compose/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/TensorFlow\.js/).length).toBeGreaterThan(0)
  })
})

describe('Projects highlights', () => {
  it('marks exactly the agreed phrases in each summary and keeps the summary text whole', () => {
    render(<Projects data={data} />)
    for (const p of data.projects) {
      const card = screen.getByRole('heading', { level: 3, name: p.name }).closest('article, li')!
      const marks = [...card.querySelectorAll('mark')].map((m) => m.textContent)
      expect(marks, p.name).toEqual(p.highlights)
      const summary = [...card.querySelectorAll('p')].find((el) => el.textContent === p.summary)
      expect(summary, `${p.name} summary text`).toBeDefined()
    }
  })
})
describe('Projects anchors', () => {
  it('gives every project a card the skill panels can link to', () => {
    const { container } = render(<Projects data={data} />)
    for (const p of data.projects) {
      const card = container.querySelector(`#project-${p.id}`)
      expect(card, p.id).not.toBeNull()
      expect(within(card as HTMLElement).getByRole('heading', { level: 3, name: p.name })).toBeInTheDocument()
    }
  })
})
