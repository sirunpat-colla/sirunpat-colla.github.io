import { anchorOf, jumpTarget, skillsOf, sourcesOf } from '../lib/skillMap'
import type { SiteData, Skill, Source } from '../types'
import { SkillIcon } from './SkillIcon'

type Level = 'h3' | 'h4'

function CloseButton({ label, onClose }: { label: string; onClose: () => void }) {
  return (
    <button type="button" className="sd-close" aria-label={label} onClick={onClose}>
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path d="M6 6l12 12M18 6 6 18" />
      </svg>
    </button>
  )
}

const seeLabel = (data: SiteData, target: 'projects' | 'activities') =>
  target === 'projects' ? data.ui.skills.seeWork : data.ui.skills.seeActivities

/** A skill explained: where it was used, with one small card per project or activity. */
export function SkillDetail({
  data,
  skill,
  level,
  id,
  onClose,
}: {
  data: SiteData
  skill: Skill
  level: Level
  id?: string
  onClose?: () => void
}) {
  const Title = level
  const sources = sourcesOf(data, skill.id)
  const target = jumpTarget(sources)
  return (
    <div id={id} className="skill-detail">
      {onClose && <CloseButton label={data.ui.skills.close} onClose={onClose} />}
      <div className="sd-head">
        <Title className="sd-title">
          <SkillIcon id={skill.id} />
          {skill.name}
        </Title>
        <p className="sd-meta">{data.ui.skills.usedIn(sources.length)}</p>
        <a className="sd-jump" href={`#${target}`}>
          {seeLabel(data, target)}
        </a>
      </div>
      <ul className="sd-cards">
        {sources.map((src) => {
          const note = skill.usage?.[src.id]
          return (
            <li key={src.id}>
              <a href={anchorOf(src)}>{src.name}</a>
              {note && <p>{note}</p>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** A project or activity explained: the skills it used, each with how it was used when we know. */
export function SourceDetail({
  data,
  source,
  level,
  onClose,
}: {
  data: SiteData
  source: Source
  level: Level
  onClose?: () => void
}) {
  const Title = level
  const skills = skillsOf(data, source.id)
  return (
    <div className="skill-detail">
      {onClose && <CloseButton label={data.ui.skills.close} onClose={onClose} />}
      <div className="sd-head">
        <Title className="sd-title">{source.name}</Title>
        <p className="sd-meta">{data.ui.skills.uses(skills.length)}</p>
        <a className="sd-jump" href={anchorOf(source)}>
          {seeLabel(data, source.kind === 'project' ? 'projects' : 'activities')}
        </a>
      </div>
      <ul className="sd-cards">
        {skills.map((s) => {
          const note = s.usage?.[source.id]
          return (
            <li key={s.id}>
              <span className="sd-skill">
                <SkillIcon id={s.id} />
                {s.name}
              </span>
              {note && <p>{note}</p>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
