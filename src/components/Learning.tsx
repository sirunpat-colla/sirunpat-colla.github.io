import type { SiteData } from '../types'
import { Section } from './Section'

export function Learning({ data }: { data: SiteData }) {
  return (
    <Section id="learning" number="04" title="กำลังเรียนอยู่">
      <ul className="learning-list">
        {data.learning.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Section>
  )
}
