import type { CSSProperties } from 'react'
import { FadeImage } from '@/components/site/stock-photo'
import { cn } from '@/lib/cn'
import type { PackShot } from '@/lib/home-picks'

/**
 * One curated pack shot (src/lib/home-picks.ts): a real product we sell, cut out or on white,
 * shown whole. Decorative wherever the name is already written next to it.
 */
export function HomePackShot({
  shot,
  sizes,
  className,
  imgClassName,
  preload = false,
  alt = '',
  style,
}: {
  shot: PackShot
  sizes: string
  className?: string
  imgClassName?: string
  preload?: boolean
  alt?: string
  style?: CSSProperties
}) {
  return (
    <span className={cn('relative block', className)} style={style}>
      <FadeImage
        src={shot.src}
        alt={alt}
        width={shot.width}
        height={shot.height}
        sizes={sizes}
        preload={preload}
        className={cn('size-full object-contain', imgClassName)}
      />
    </span>
  )
}
