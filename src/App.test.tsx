import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { content } from './content'

beforeEach(() => {
  localStorage.clear()
  document.documentElement.lang = ''
})

const h2s = () => screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent ?? '')

describe('App', () => {
  it('opens in English with sections numbered 01 to 05 in the agreed order', () => {
    render(<App />)
    const keys = ["Work I'm proud of", 'Skills', 'Activities', 'Education', 'Contact']
    const titles = h2s()
    expect(titles).toHaveLength(keys.length)
    keys.forEach((k, i) => {
      expect(titles[i]).toContain(k)
      expect(titles[i]).toContain(`0${i + 1}`)
    })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(content.en.headline)
    expect(document.documentElement.lang).toBe('en')
  })

  it('switches to Thai with the toggle, with the same five sections', async () => {
    render(<App />)
    await userEvent.setup().click(screen.getByRole('button', { name: 'ไทย' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(content.th.headline)
    expect(h2s()).toHaveLength(5)
    expect(document.documentElement.lang).toBe('th')
    expect(screen.getByRole('button', { name: 'EN' })).toBeInTheDocument()
  })

  it('switches back to English', async () => {
    render(<App />)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'ไทย' }))
    await user.click(screen.getByRole('button', { name: 'EN' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(content.en.headline)
  })

  it('remembers the chosen language on the next visit', async () => {
    const first = render(<App />)
    await userEvent.setup().click(screen.getByRole('button', { name: 'ไทย' }))
    first.unmount()
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(content.th.headline)
  })

  it('ignores a stored value that is not a known language', () => {
    localStorage.setItem('lang', 'fr')
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(content.en.headline)
  })

  it('has no learning section', () => {
    render(<App />)
    expect(document.getElementById('learning')).toBeNull()
  })
})
