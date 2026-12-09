/** The "open to internships" pill used in the hero and in the contact section. */
export function OpenTo({ text }: { text: string }) {
  return (
    <p className="open-to">
      <span className="open-dot" aria-hidden="true" />
      {text}
    </p>
  )
}
