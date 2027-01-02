'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

const arrow =
  'absolute top-[38%] z-raised hidden size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-line bg-surface text-ink shadow-lift transition-[background-color,color,opacity,transform] duration-150 hover:border-crimson hover:bg-crimson hover:text-on-dark active:scale-95 disabled:pointer-events-none disabled:opacity-0 lg:grid'

/**
 * A row of cards that scrolls sideways (docs/home-v4/PLAN.md): snap on touch, and on wide
 * screens two round arrows on the rail's edges that page it by its own width. An arrow fades out
 * at its end. The cards are server-rendered children; only the scrolling is client code.
 */
export function HomeRail({
  children,
  label,
  className,
}: {
  children: ReactNode
  /** Names the scroll region for screen readers, e.g. "Jamaican favourites". */
  label: string
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const measure = useCallback(() => {
    const el = ref.current
    if (!el) return
    setAtStart(el.scrollLeft <= 4)
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      el.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [measure])

  const page = (dir: 1 | -1) => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <div className="relative">
      <div
        ref={ref}
        role="region"
        aria-label={label}
        tabIndex={0}
        className={cn(
          'bleed-gutter rail scroll-px-[clamp(1rem,0.422rem+2.465vw,2rem)] gap-3 py-2 focus-visible:outline-offset-4 sm:gap-4',
          className,
        )}
      >
        {children}
      </div>
      <button
        type="button"
        onClick={() => page(-1)}
        disabled={atStart}
        aria-label="Scroll back"
        className={cn(arrow, '-left-5')}
      >
        <ChevronLeft className="size-icon" aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => page(1)}
        disabled={atEnd}
        aria-label="Scroll forward"
        className={cn(arrow, '-right-5')}
      >
        <ChevronRight className="size-icon" aria-hidden />
      </button>
    </div>
  )
}
