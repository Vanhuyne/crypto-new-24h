'use client'

import Image, { ImageProps } from 'next/image'
import { useState, ReactNode } from 'react'

type Props = Omit<ImageProps, 'onError' | 'src'> & {
  src: string
  fallback: ReactNode
}

export default function SafeImage({ src, fallback, alt, ...rest }: Props) {
  const [errored, setErrored] = useState(false)
  if (errored) return <>{fallback}</>
  return (
    <Image
      {...rest}
      src={src}
      alt={alt}
      onError={() => setErrored(true)}
    />
  )
}
