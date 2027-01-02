'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

/** True for a left click on a link to another page of this site. */
function isPageLink(e: MouseEvent): HTMLAnchorElement | null {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
    return null
  const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
  if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return null
  const url = new URL(a.href, location.href)
  if (url.origin !== location.origin) return null
  // Same page (a filter, a #section): no page load to show.
  if (url.pathname === location.pathname) return null
  return a
}

/**
 * Motion between pages (polish v1, January 1, 2027), in two parts:
 * - a thin signal-red line across the very top from the moment a link is clicked until the
 *   next page is in, so a tap never feels ignored on a slow phone connection;
 * - the new page's content fades and rises 8px into place, while the header stays still.
 * Both skip for reduced motion (the line still shows, without easing).
 */
export function RouteMotion() {
  const pathname = usePathname()
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle')
  const first = useRef(true)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (isPageLink(e)) setState('loading')
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setState((s) => (s === 'loading' ? 'done' : s))
    const main = document.getElementById('main')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (main && !still) {
      main.animate(
        [
          { opacity: 0, transform: 'translateY(8px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      )
    }
  }, [pathname])

  useEffect(() => {
    if (state === 'done') {
      const t = setTimeout(() => setState('idle'), 450)
      return () => clearTimeout(t)
    }
    if (state === 'loading') {
      // A link that never lands (offline, an error page on the same path): give up quietly.
      const t = setTimeout(() => setState('idle'), 12_000)
      return () => clearTimeout(t)
    }
  }, [state])

  if (state === 'idle') return null
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-overlay h-0.75 print:hidden"
    >
      <div
        className={
          state === 'loading'
            ? 'h-full origin-left [animation:nav-progress_8s_var(--ease-out-soft)_forwards] bg-signal'
            : 'h-full origin-left scale-x-100 bg-signal opacity-0 transition-[scale,opacity] duration-400 ease-out-soft'
        }
      />
    </div>
  )
}
