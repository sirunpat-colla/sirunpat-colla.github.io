import { type ReactNode, useEffect, useRef, useState } from 'react'

type Props = { id: string; number: string; title: string; children: ReactNode }

/** True once the element has scrolled into view (or at once when the browser
 *  cannot tell), so a section only plays its entrance when it is seen. */
function useSeen<T extends Element>() {
  const ref = useRef<T>(null)
  // Without IntersectionObserver there is nothing to wait for: show it at once.
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true)
          observer.disconnect()
        }
      },
      { threshold: 0.08 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return [ref, seen] as const
}

export function Section({ id, number, title, children }: Props) {
  const [ref, seen] = useSeen<HTMLElement>()
  return (
    <section
      ref={ref}
      id={id}
      className={`section reveal${seen ? ' is-in' : ''}`}
      aria-labelledby={`${id}-title`}
    >
      <h2 id={`${id}-title`} className="section-title">
        <span className="section-num" aria-hidden="true">
          {number}
        </span>
        {title}
      </h2>
      {children}
    </section>
  )
}
