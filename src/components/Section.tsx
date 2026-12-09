import type { ReactNode } from 'react'

type Props = { id: string; number: string; title: string; children: ReactNode }

export function Section({ id, number, title, children }: Props) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-title`}>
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
