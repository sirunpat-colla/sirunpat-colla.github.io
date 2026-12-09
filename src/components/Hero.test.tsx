import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { data } from '../data'
import { Contact } from './Contact'
import { Hero } from './Hero'

describe('Hero', () => {
  it('shows the headline in the h1', () => {
    render(<Hero data={data} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(data.headline)
  })

  it('shows the name and tagline from data', () => {
    render(<Hero data={data} />)
    expect(screen.getByText(data.name)).toBeInTheDocument()
    expect(screen.getByText(data.tagline)).toBeInTheDocument()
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

describe('Contact', () => {
  it('shows the email address as visible text', () => {
    render(<Contact data={data} />)
    expect(screen.getByText('sirunpatfn@gmail.com')).toBeInTheDocument()
  })

  it('has the contact section heading', () => {
    render(<Contact data={data} />)
    expect(screen.getByRole('heading', { level: 2, name: /ติดต่อ/ })).toBeInTheDocument()
  })
})
