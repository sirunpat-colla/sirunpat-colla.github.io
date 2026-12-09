import type { ReactNode } from 'react'
import { useSeen } from '../lib/useSeen'

type Props = { id: string; number: string; title: string; children: ReactNode }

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
