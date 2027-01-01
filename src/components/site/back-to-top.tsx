'use client'

import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

/**
 * Back to the top, once the visitor is well down a long page. It sits just above the support
 * button and glides the page up (instantly with reduced motion, via the global rule).
 */
export function BackToTop() {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 1200)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <button
      type="button"
      onClick={() => {
        window.scrollTo({ top: 0 })
        document.getElementById('main')?.focus({ preventScroll: true })
      }}
      aria-label="Back to the top"
      tabIndex={shown ? 0 : -1}
      aria-hidden={!shown || undefined}
      className={cn(
        'fixed right-5.5 bottom-[calc(5.5rem+var(--dock-offset,0px))] z-overlay grid size-11 cursor-pointer place-items-center rounded-full border border-line bg-surface text-ink shadow-float transition-[opacity,translate,background-color] duration-300 ease-out-soft hover:bg-surface-muted sm:right-7.5 sm:bottom-[calc(6.25rem+var(--dock-offset,0px))] print:hidden',
        shown ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0',
      )}
    >
      <ArrowUp className="size-icon" aria-hidden />
    </button>
  )
}
