import type { CSSProperties } from 'react'
import type { Project, SiteData } from '../types'
import { ExternalLink } from './ExternalLink'
import { Highlighted } from './Highlighted'
import { ImageSlot } from './ImageSlot'
import { Section } from './Section'

function Meta({ project }: { project: Project }) {
  return (
    <p className="project-meta">
      {project.teamNote} · {project.stack.join(', ')}
    </p>
  )
}

function Links({ project }: { project: Project }) {
  return (
    <p className="project-links">
      {project.links.map((l) => (
        <ExternalLink key={l.href} href={l.href}>
          {l.label}
        </ExternalLink>
      ))}
    </p>
  )
}

export function Projects({ data }: { data: SiteData }) {
  const featured = data.projects.filter((p) => p.featured)
  const rest = data.projects.filter((p) => !p.featured)

  return (
    <Section id="projects" number="01" title={data.ui.sections.projects}>
      {featured.map((p) => (
        <article key={p.id} id={`project-${p.id}`} className="project-featured">
          {/* First in the source so the text can flow around it. */}
          <ImageSlot
            src={p.image}
            alt={data.ui.shotAlt(p.name)}
            waiting={data.ui.waiting}
            className="project-shot"
          />
          <div className="project-featured-text">
            <h3>{p.name}</h3>
            <p>
              <Highlighted text={p.summary} phrases={p.highlights} />
            </p>
            <Meta project={p} />
            <Links project={p} />
          </div>
        </article>
      ))}

      <ul className="project-rows">
        {rest.map((p, i) => (
          <li key={p.id} id={`project-${p.id}`} className="project-row" style={{ '--i': i } as CSSProperties}>
            <h3>{p.name}</h3>
            <p>
              <Highlighted text={p.summary} phrases={p.highlights} />
            </p>
            <Meta project={p} />
            <Links project={p} />
          </li>
        ))}
      </ul>
    </Section>
  )
}
