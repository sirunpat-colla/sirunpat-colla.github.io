import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { dataEn, dataTh, dataTh as data } from '../data'
import { Contact } from './Contact'
import { Hero } from './Hero'

describe('Hero', () => {
  it('makes the name the h1', () => {
    render(<Hero data={data} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(data.name)
  })

  it('shows the role, the education line and the headline under the name', () => {
    render(<Hero data={data} />)
    expect(screen.getByText(data.role)).toBeInTheDocument()
    expect(screen.getByText(data.tagline)).toBeInTheDocument()
    expect(screen.getByText(data.headline)).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: data.headline })).toBeNull()
  })

  it('shows what the internship search is open to', () => {
    render(<Hero data={data} />)
    expect(screen.getByText(data.openTo)).toBeInTheDocument()
  })

  it('highlights exactly the agreed phrases inside the intro and keeps the intro text whole', () => {
    const { container } = render(<Hero data={data} />)
    const marks = [...container.querySelectorAll('mark')].map((m) => m.textContent)
    expect(marks).toEqual(data.highlights)
    expect(container.querySelector('.hero-intro')!.textContent).toBe(data.intro)
  })

  it('shows an intro with no highlights as plain text', () => {
    const { container } = render(<Hero data={{ ...data, highlights: [] }} />)
    expect(container.querySelectorAll('mark')).toHaveLength(0)
    expect(container.querySelector('.hero-intro')!.textContent).toBe(data.intro)
  })

  it('links every contact with the href from data', () => {
    render(<Hero data={data} />)
    for (const c of data.contacts) {
      expect(screen.getByRole('link', { name: c.label })).toHaveAttribute('href', c.href)
    }
  })

  it('opens https links in a new tab safely', () => {
    render(<Hero data={data} />)
    const gh = screen.getByRole('link', { name: 'GitHub' })
    expect(gh).toHaveAttribute('target', '_blank')
    expect(gh).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('does not link a resume that does not exist yet', () => {
    render(<Hero data={{ ...data, resumeHref: undefined }} />)
    expect(screen.queryByRole('link', { name: /resume/i })).toBeNull()
    expect(screen.getByText(/เร็ว ๆ นี้/)).toBeInTheDocument()
  })

  it('links the resume once a file is set', () => {
    render(<Hero data={{ ...data, resumeHref: 'resume.pdf' }} />)
    expect(screen.getByRole('link', { name: /resume/i })).toHaveAttribute('href', 'resume.pdf')
  })

  it('has a photo with alt text and falls back to a waiting box when the file is missing', () => {
    render(<Hero data={data} />)
    const img = screen.getByAltText(/รูปถ่าย/)
    fireEvent.error(img)
    expect(screen.queryByAltText(/รูปถ่าย/)).toBeNull()
    expect(screen.getByText(/รอรูปจริง/)).toBeInTheDocument()
  })
})

describe('Hero language toggle', () => {
  it('offers the other language and reports the choice', () => {
    const picked: string[] = []
    const { unmount } = render(<Hero data={dataTh} onLangChange={(l) => picked.push(l)} />)
    fireEvent.click(screen.getByRole('button', { name: 'EN' }))
    unmount()
    render(<Hero data={dataEn} onLangChange={(l) => picked.push(l)} />)
    fireEvent.click(screen.getByRole('button', { name: 'ไทย' }))
    expect(picked).toEqual(['en', 'th'])
  })

  it('marks the Thai label as Thai for screen readers', () => {
    render(<Hero data={dataEn} onLangChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'ไทย' })).toHaveAttribute('lang', 'th')
  })

  it('shows no toggle when nothing listens for it', () => {
    render(<Hero data={dataTh} />)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('translates the navigation and the resume button', () => {
    render(<Hero data={dataEn} />)
    expect(screen.getByRole('link', { name: 'Skills' })).toHaveAttribute('href', '#skills')
    expect(screen.getByRole('link', { name: 'Download Resume' })).toHaveAttribute('href', 'resume/Sirunpat-Boonma-Resume-EN.pdf')
    expect(screen.getByAltText(/photo of Fin/i)).toBeInTheDocument()
  })
})

describe('Contact', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('shows the email address as visible text', () => {
    render(<Contact data={data} />)
    expect(screen.getByText('sirunpatfn@gmail.com')).toBeInTheDocument()
  })

  it('has the contact section heading and a headline about the internship', () => {
    render(<Contact data={data} />)
    expect(screen.getByRole('heading', { level: 2, name: /ติดต่อ/ })).toBeInTheDocument()
    expect(screen.getByText(data.ui.contact.headline)).toBeInTheDocument()
    expect(screen.getByText(data.openTo)).toBeInTheDocument()
  })

  it('lists every contact as a row with its label and a readable address', () => {
    render(<Contact data={data} />)
    const rows = within(screen.getByRole('list', { name: data.ui.contact.listLabel })).getAllByRole('link')
    expect(rows).toHaveLength(data.contacts.length)
    data.contacts.forEach((c, i) => {
      expect(rows[i]).toHaveAttribute('href', c.href)
      expect(rows[i]).toHaveTextContent(c.label)
    })
    expect(rows[1]).toHaveTextContent('github.com/sirunpat-colla')
    expect(rows[1].textContent).not.toContain('https://')
    expect(rows[2]).toHaveTextContent('linkedin.com/in/sirunpat-boonma-97060b454')
  })

  it('copies the email address and says so, then goes back to the normal label', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    render(<Contact data={data} />)

    fireEvent.click(screen.getByRole('button', { name: data.ui.contact.copy }))
    expect(writeText).toHaveBeenCalledWith('sirunpatfn@gmail.com')
    expect(await screen.findByRole('button', { name: data.ui.contact.copied })).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(2500)
    })
    expect(screen.getByRole('button', { name: data.ui.contact.copy })).toBeInTheDocument()
  })

  it('does not claim the email was copied when the browser refuses', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    render(<Contact data={data} />)

    fireEvent.click(screen.getByRole('button', { name: data.ui.contact.copy }))
    await act(async () => {})
    expect(screen.queryByRole('button', { name: data.ui.contact.copied })).toBeNull()
    expect(screen.getByRole('button', { name: data.ui.contact.copy })).toBeInTheDocument()
  })

  it('has no copy button where the browser has no clipboard', () => {
    vi.stubGlobal('navigator', {})
    render(<Contact data={data} />)
    expect(screen.queryByRole('button')).toBeNull()
  })
})
