import { useEffect, useRef, useState } from 'react'

/** True once the element has scrolled into view (or at once when the browser
 *  cannot tell), so an entrance animation only plays when it is seen. */
export function useSeen<T extends Element>(threshold = 0.08) {
  const ref = useRef<T>(null)
  // Without IntersectionObserver there is nothing to wait for: show it at once.
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true)
          observer.disconnect()
        }
      },
      { threshold },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])

  return [ref, seen] as const
}
