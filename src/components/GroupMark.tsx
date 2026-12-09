import type { SkillGroup } from '../types'

/** A small shape that tells the skill groups apart without relying on colour. */
export function GroupMark({ group }: { group: SkillGroup }) {
  return <span className="group-mark" data-group={group} aria-hidden="true" />
}
