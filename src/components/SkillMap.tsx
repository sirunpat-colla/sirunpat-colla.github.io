import { useMemo, useState } from 'react'
import { skillsOf } from '../lib/skillMap'
import type { SiteData } from '../types'
import { Section } from './Section'

const ROW = 34
const BUTTON_H = 30

type Layout = {
  height: number
  sources: { id: string; name: string; label: string; y: number }[]
  skills: { id: string; name: string; y: number; sources: string[] }[]
}

/** Skills are ordered by their first source so most lines stay short; source
 *  buttons sit at the average height of their skills and are pushed apart so
 *  they never overlap. */
function buildLayout(data: SiteData): Layout {
  const sources = [...data.projects, ...data.activities].filter(
    (s) => skillsOf(data, s.id).length > 0,
  )
  const rank = (id: string) => sources.findIndex((s) => s.id === id)
  const skills = data.skills
    .filter((s) => !s.selfTaught)
    .sort((a, b) => rank(a.sources[0]) - rank(b.sources[0]))
    .map((s, i) => ({ id: s.id, name: s.name, sources: s.sources, y: i * ROW + ROW / 2 }))

  let prev = -Infinity
  const placed = sources.map((s) => {
    const mine = skills.filter((k) => k.sources.includes(s.id))
    const wanted = mine.reduce((sum, k) => sum + k.y, 0) / mine.length
    const y = Math.max(wanted, prev + ROW)
    prev = y
    return { id: s.id, name: s.name, label: s.shortName ?? s.name, y }
  })

  return { height: Math.max(skills.length * ROW, prev + ROW), sources: placed, skills }
}

export function SkillMap({ data }: { data: SiteData }) {
  const [selected, setSelected] = useState<string | null>(null)
  const layout = useMemo(() => buildLayout(data), [data])
  const selfTaught = data.skills.filter((s) => s.selfTaught)
  const skillY = new Map(layout.skills.map((k) => [k.id, k.y]))

  const isLinked = (skillSources: string[]) => selected !== null && skillSources.includes(selected)

  return (
    <Section id="skills" number="02" title="แผนผังทักษะ">
      <p className="skills-lead">
        ทักษะแต่ละอย่างมาจากงานไหน กดชื่อโปรเจกต์เพื่อดูเส้นของมัน
      </p>

      <div className="skill-graph" style={{ height: layout.height }}>
        <div className="sg-sources">
          {layout.sources.map((s) => (
            <button
              key={s.id}
              type="button"
              className="sg-source"
              aria-pressed={selected === s.id}
              style={{ top: s.y - BUTTON_H / 2, height: BUTTON_H }}
              onClick={() => setSelected(selected === s.id ? null : s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <svg
          className="sg-lines"
          aria-hidden="true"
          viewBox={`0 0 100 ${layout.height}`}
          preserveAspectRatio="none"
        >
          {layout.sources.flatMap((s) =>
            layout.skills
              .filter((k) => k.sources.includes(s.id))
              .map((k) => (
                <path
                  key={`${s.id}-${k.id}`}
                  d={`M0 ${s.y} C 50 ${s.y}, 50 ${skillY.get(k.id)} 100 ${skillY.get(k.id)}`}
                  data-source={s.id}
                  data-skill={k.id}
                  data-active={selected === s.id ? 'true' : 'false'}
                />
              )),
          )}
        </svg>

        <ul className="sg-skills">
          {layout.skills.map((k) => (
            <li
              key={k.id}
              data-skill-label={k.id}
              className={
                isLinked(k.sources) ? 'is-active' : selected !== null ? 'is-dim' : undefined
              }
              style={{ top: k.y - ROW / 2, height: ROW }}
            >
              {k.name}
            </li>
          ))}
        </ul>
      </div>

      <ul className="skill-list" aria-label="ทักษะแยกตามโปรเจกต์">
        {layout.sources.map((s) => (
          <li key={s.id}>
            <strong>{s.name}</strong>: {skillsOf(data, s.id).map((k) => k.name).join(', ')}
          </li>
        ))}
      </ul>

      <section className="self-taught" aria-label="เรียนรู้เอง">
        <h3>เรียนรู้เอง</h3>
        <p>ทักษะที่ผมฝึกนอกโปรเจกต์ จึงไม่มีเส้นโยงไปหางานไหน</p>
        <ul>
          {selfTaught.map((s) => (
            <li key={s.id}>{s.name}</li>
          ))}
        </ul>
      </section>
    </Section>
  )
}
