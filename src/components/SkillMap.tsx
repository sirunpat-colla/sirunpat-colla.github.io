import { type CSSProperties, useMemo, useRef, useState } from 'react'
import { GROUP_LABEL, GROUP_ORDER } from '../lib/groups'
import { skillsOf } from '../lib/skillMap'
import type { SiteData, SkillGroup } from '../types'
import { GroupMark } from './GroupMark'
import { Section } from './Section'
import { SkillDetail, SourceDetail } from './SkillDetail'
import { SkillIcon } from './SkillIcon'

const ROW = 30
const BUTTON_H = 27

type Mode = 'index' | 'graph'
type Selection = { kind: 'skill' | 'source'; id: string } | null

type Layout = {
  height: number
  skills: { id: string; name: string; group: SkillGroup; sources: string[]; y: number }[]
  sources: { id: string; label: string; y: number }[]
}

/** Skills run down the left grouped like the Index; projects and activities are
 *  spread evenly down the right, so every line has room to curve. */
function buildLayout(data: SiteData): Layout {
  const skills = GROUP_ORDER.flatMap((g) => data.skills.filter((s) => s.group === g && !s.selfTaught)).map(
    (s, i) => ({ id: s.id, name: s.name, group: s.group, sources: s.sources, y: i * ROW + ROW / 2 }),
  )
  const height = skills.length * ROW
  const used = [...data.projects, ...data.activities].filter((s) => skillsOf(data, s.id).length > 0)
  const sources = used.map((s, i) => ({
    id: s.id,
    label: s.shortName ?? s.name,
    y: ((i + 0.5) * height) / used.length,
  }))
  return { height, skills, sources }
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
    skills: data.skills.filter((s) => s.group === g),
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
            {c.skills.map((s, i) => {
              const isOpen = open.has(s.id)
              const panelId = `skill-panel-${s.id}`
              return (
                <li key={s.id} style={{ '--i': i } as CSSProperties}>
                  <div className="skill-row">
                    <SkillIcon id={s.id} />
                    <span className="skill-name">{s.name}</span>
                    {!s.selfTaught && (
                      <button
                        type="button"
                        className="skill-count"
                        aria-label={data.ui.skills.open(s.sources.length, s.name)}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggle(s.id)}
                      >
                        {s.sources.length}
                      </button>
                    )}
                  </div>
                  {isOpen && <SkillDetail data={data} skill={s} level="h4" id={panelId} />}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

function GraphView({ data }: { data: SiteData }) {
  const [selected, setSelected] = useState<Selection>(null)
  const graphRef = useRef<HTMLDivElement>(null)
  const layout = useMemo(() => buildLayout(data), [data])
  const skillY = new Map(layout.skills.map((k) => [k.id, k.y]))
  const press = (kind: 'skill' | 'source', id: string) =>
    setSelected(selected?.kind === kind && selected.id === id ? null : { kind, id })

  // Closing hands the focus back to the button that was pressed, so keyboard users keep their place.
  const close = () => {
    const pressed = graphRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')
    setSelected(null)
    pressed?.focus()
  }

  const skillSelected = selected?.kind === 'skill' ? selected.id : null
  const sourceSelected = selected?.kind === 'source' ? selected.id : null
  const linkedSources = new Set(
    skillSelected ? (layout.skills.find((k) => k.id === skillSelected)?.sources ?? []) : [],
  )
  const stateOf = (linked: boolean) => (selected === null ? undefined : linked ? 'is-active' : 'is-dim')

  const chosenSkill = data.skills.find((s) => s.id === skillSelected)
  const chosenSource = [...data.projects, ...data.activities].find((s) => s.id === sourceSelected)
  const groups = GROUP_ORDER.filter((g) => layout.skills.some((k) => k.group === g))

  return (
    <div className="skill-graph-wrap">
      <div>
        <p className="skills-lead graph-lead">{data.ui.skills.graphLead}</p>
        <ul className="sg-legend" aria-hidden="true">
          {groups.map((g) => (
            <li key={g}>
              <GroupMark group={g} />
              {GROUP_LABEL[g]}
            </li>
          ))}
        </ul>

        <div ref={graphRef} className="skill-graph" data-testid="skill-graph" style={{ height: layout.height }}>
          <ul className="sg-skills">
            {layout.skills.map((k, i) => (
              <li
                key={k.id}
                data-skill-label={k.id}
                className={stateOf(sourceSelected !== null && k.sources.includes(sourceSelected))}
                style={{ top: k.y - BUTTON_H / 2, height: BUTTON_H, '--i': i } as CSSProperties}
              >
                <button
                  type="button"
                  className="sg-skill"
                  title={k.name}
                  aria-pressed={skillSelected === k.id}
                  onClick={() => press('skill', k.id)}
                >
                  <GroupMark group={k.group} />
                  <SkillIcon id={k.id} />
                  <span className="sg-name">{k.name}</span>
                  <span className="sg-count" aria-hidden="true">
                    {k.sources.length}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <svg
            className="sg-lines"
            aria-hidden="true"
            viewBox={`0 0 100 ${layout.height}`}
            preserveAspectRatio="none"
          >
            {layout.sources.flatMap((s) =>
              layout.skills
                .filter((k) => k.sources.includes(s.id))
                .map((k) => {
                  const y = skillY.get(k.id)
                  const active = sourceSelected === s.id || skillSelected === k.id
                  return (
                    <path
                      key={`${s.id}-${k.id}`}
                      d={`M0 ${y} C 55 ${y}, 45 ${s.y} 100 ${s.y}`}
                      data-source={s.id}
                      data-skill={k.id}
                      data-active={active ? 'true' : 'false'}
                    />
                  )
                }),
            )}
          </svg>

          <ul className="sg-sources">
            {layout.sources.map((s) => (
              <li
                key={s.id}
                className={stateOf(linkedSources.has(s.id) || sourceSelected === s.id)}
                style={{ top: s.y - 17, height: 34 }}
              >
                <button
                  type="button"
                  className="sg-source"
                  aria-pressed={sourceSelected === s.id}
                  onClick={() => press('source', s.id)}
                >
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Stays beside the list while you scroll it, so the answer is never off screen. */}
      <section className="sg-detail" aria-label={data.ui.skills.detail}>
        {chosenSkill ? (
          <SkillDetail data={data} skill={chosenSkill} level="h3" onClose={close} />
        ) : chosenSource ? (
          <SourceDetail data={data} source={chosenSource} level="h3" onClose={close} />
        ) : (
          <p className="sd-empty">{data.ui.skills.graphLead}</p>
        )}
      </section>
    </div>
  )
}

export function SkillMap({ data }: { data: SiteData }) {
  const [mode, setMode] = useState<Mode>('index')

  return (
    <Section id="skills" number="02" title={data.ui.sections.skills}>
      <div className="skills-head">
        <p className="skills-lead">{data.ui.skills.lead}</p>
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
