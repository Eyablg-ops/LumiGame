import { useEffect, useState, type ReactNode } from 'react'

interface Props {
  src?: string
  alt: string
  className?: string
  fallback?: ReactNode
}

export function Pictogram({ src, alt, className, fallback }: Props) {
  const [failed, setFailed] = useState(false)
  useEffect(() => { setFailed(false) }, [src])
  if (!src || failed) return <>{fallback ?? null}</>
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
      loading="lazy"
    />
  )
}
