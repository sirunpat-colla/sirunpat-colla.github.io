import { render } from '@testing-library/react'
import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Section } from './Section'

type Callback = (entries: { isIntersecting: boolean; target: Element }[]) => void

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Section reveal on scroll', () => {
  it('is visible straight away when the browser has no IntersectionObserver', () => {
    const { container } = render(
      <Section id="a" number="01" title="A">
        x
      </Section>,
    )
    expect(container.querySelector('section')!).toHaveClass('reveal', 'is-in')
  })

  it('stays hidden until it scrolls into view, then reveals once and stops watching', () => {
    let callback: Callback = () => {}
    const disconnect = vi.fn()
    class FakeObserver {
      constructor(cb: Callback) {
        callback = cb
      }
      observe() {}
      unobserve() {}
      disconnect = disconnect
    }
    vi.stubGlobal('IntersectionObserver', FakeObserver)

    const { container } = render(
      <Section id="a" number="01" title="A">
        x
      </Section>,
    )
    const section = container.querySelector('section')!
    expect(section).toHaveClass('reveal')
    expect(section).not.toHaveClass('is-in')

    act(() => callback([{ isIntersecting: false, target: section }]))
    expect(section).not.toHaveClass('is-in')

    act(() => callback([{ isIntersecting: true, target: section }]))
    expect(section).toHaveClass('is-in')
    expect(disconnect).toHaveBeenCalled()
  })
})
