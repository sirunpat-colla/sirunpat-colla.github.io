import { Fragment } from 'react'

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** The text with the given phrases wrapped in <mark>; the text itself is unchanged. */
export function Highlighted({ text, phrases }: { text: string; phrases: string[] }) {
  if (phrases.length === 0) return <>{text}</>
  const pattern = new RegExp(`(${phrases.map(escapeRegExp).join('|')})`)
  return (
    <>
      {text.split(pattern).map((part, i) =>
        phrases.includes(part) ? <mark key={i}>{part}</mark> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  )
}
