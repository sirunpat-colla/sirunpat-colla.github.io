import type { CSSProperties } from 'react'
import { useSeen } from '../lib/useSeen'

/** The last commit, as `git log` would print it. It types itself out when scrolled into view. */
export function BuildStamp() {
  // Watch a wrapper, not the line itself: the line is clipped away until it is
  // seen, and a clipped element never counts as visible.
  const [ref, seen] = useSeen<HTMLDivElement>(0.5)
  const { commit, subject, date } = __BUILD__
  const text = `$ git log -1 --oneline ${commit} ${subject} (${date})`
  return (
    <div ref={ref}>
      <p
        className={`build-stamp${seen ? ' is-in' : ''}`}
        style={{ '--len': text.length } as CSSProperties}
      >
        {text}
      </p>
    </div>
  )
}
