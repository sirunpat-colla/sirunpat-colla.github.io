import { iconFor } from '../lib/skillIcons'

/** Decorative icon for a skill; the skill's name is always written next to it. */
export function SkillIcon({ id }: { id: string }) {
  const icon = iconFor(id)
  if (!icon) return null
  return (
    <span className="skill-icon" aria-hidden="true">
      {icon.kind === 'brand' ? (
        <svg viewBox="0 0 24 24" focusable="false">
          <path d={icon.path} fill={`#${icon.hex}`} />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          focusable="false"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {icon.paths.map((d) => (
            <path key={d} d={d} />
          ))}
        </svg>
      )}
    </span>
  )
}
