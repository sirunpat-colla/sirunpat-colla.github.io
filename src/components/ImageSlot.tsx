import { useState } from 'react'

type Props = { src?: string; alt: string; className?: string }

/** Shows the image, or a labelled waiting box when the file is missing. */
export function ImageSlot({ src, alt, className = '' }: Props) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return <div className={`image-slot ${className}`}>รอรูปจริง</div>
  }
  return (
    <img
      className={`image-slot-img ${className}`}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
