'use client'

import { useEffect, useState } from 'react'
import { formatDuration, JAMAICA_TIME_ZONE, minutesToCutoff } from '@/lib/cutoff'

/**
 * The live line in the top strip (polish v1): is today's same-day window open right now, in
 * Jamaica time? Before the cut-off, Monday to Saturday, a breathing green dot and the time left;
 * after it, or on Sunday (possible but not promised), when the order goes out instead. Drawn
 * only after mount, from the visitor's clock, so the server HTML never disagrees with it.
 */
export function LiveStatus({ cutoff }: { cutoff: string }) {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const timer = setInterval(tick, 30_000)
    return () => clearInterval(timer)
  }, [])
  if (!now) return null

  const day = new Intl.DateTimeFormat('en-US', {
    timeZone: JAMAICA_TIME_ZONE,
    weekday: 'short',
  }).format(now)
  const left = minutesToCutoff(cutoff, now)
  const open = day !== 'Sun' && left > 0
  const next = day === 'Sat' || day === 'Sun' ? 'on Monday' : 'tomorrow'

  return (
    <p className="hidden shrink-0 items-center gap-2 rounded-full bg-crimson-deep px-3 py-1 text-xs font-semibold md:inline-flex">
      {open ? (
        <>
          <span className="live-dot text-whatsapp" aria-hidden />
          Same-day orders open, {formatDuration(left)} left
        </>
      ) : (
        <>
          <span className="size-2 rounded-full bg-mango" aria-hidden />
          Order now for delivery {next}
        </>
      )}
    </p>
  )
}
