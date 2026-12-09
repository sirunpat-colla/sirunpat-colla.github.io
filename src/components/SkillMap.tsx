import { useMemo, useState } from 'react'
import { GROUP_LABEL, GROUP_ORDER } from '../lib/groups'
import { skillsOf, sourcesOf } from '../lib/skillMap'
import type { SiteData } from '../types'
import { Section } from './Section'

const ROW = 30
const BUTTON_H = 28

type Mode = 'index' | 'graph'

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

function SelfTaught({ data }: { data: SiteData }) {
  const items = data.skills.filter((s) => s.selfTaught)
  return (
    <section className="self-taught" aria-label="เรียนรู้เอง">
      <h3>เรียนรู้เอง</h3>
      <p>ทักษะที่ผมฝึกนอกโปรเจกต์ จึงไม่มีงานให้กดดู</p>
      <ul>
        {items.map((s) => (
          <li key={s.id}>{s.name}</li>
        ))}
      </ul>
    </section>
  )
}

function IndexView({ data, hidden }: { data: SiteData; hidden: boolean }) {
  const [open, setOpen] = useState<Set<string>>(new Set())
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })

  const cards = GROUP_ORDER.map((g) => ({
    group: g,
    skills: data.skills.filter((s) => s.group === g && !s.selfTaught),
  })).filter((c) => c.skills.length > 0)

  return (
    <div className="skill-index" hidden={hidden}>
      {cards.map((c) => (
        <section key={c.group} className="skill-card">
          <header>
            <h3>{GROUP_LABEL[c.group]}</h3>
            <span className="skill-card-count" aria-hidden="true">
              {c.skills.length}
            </span>
          </header>
          <ul>
            {c.skills.map((s) => {
              const isOpen = open.has(s.id)
              const panelId = `skill-panel-${s.id}`
              return (
                <li key={s.id}>
                  <div className="skill-row">
                    <span className="skill-name">{s.name}</span>
                    <button
                      type="button"
                      className="skill-count"
                      aria-label={`${s.sources.length} งาน: ดูงานที่ใช้ ${s.name}`}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggle(s.id)}
                    >
                      {s.sources.length}
                    </button>
                  </div>
                  {isOpen && (
                    <ul id={panelId} className="skill-panel">
                      {sourcesOf(data, s.id).map((src) => (
                        <li key={src.id}>{src.name}</li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      <SelfTaught data={data} />
    </div>
  )
}

function GraphView({ data }: { data: SiteData }) {
  const [selected, setSelected] = useState<string | null>(null)
  const layout = useMemo(() => buildLayout(data), [data])
  const skillY = new Map(layout.skills.map((k) => [k.id, k.y]))
  const isLinked = (skillSources: string[]) => selected !== null && skillSources.includes(selected)

  return (
    <>
      <p className="skills-lead graph-lead">กดชื่อโปรเจกต์ เพื่อดูว่าเส้นไหนโยงไปที่ทักษะอะไร</p>
      <div className="skill-graph" data-testid="skill-graph" style={{ height: layout.height }}>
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
      <SelfTaught data={data} />
    </>
  )
}

export function SkillMap({ data }: { data: SiteData }) {
  const [mode, setMode] = useState<Mode>('index')

  return (
    <Section id="skills" number="02" title="แผนผังทักษะ">
      <div className="skills-head">
        <p className="skills-lead">ทักษะแต่ละอย่างมาจากงานไหน เปิดดูได้สองแบบ</p>
        <div className="skill-toggle">
          {(['index', 'graph'] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
            >
              {m === 'index' ? 'Index' : 'Graph'}
            </button>
          ))}
        </div>
      </div>

      {/* Index stays in the page (hidden) while Graph is shown so phones, where
          the graph is too wide, can always fall back to it. */}
      <IndexView data={data} hidden={mode === 'graph'} />
      {mode === 'graph' && <GraphView data={data} />}
    </Section>
  )
}
