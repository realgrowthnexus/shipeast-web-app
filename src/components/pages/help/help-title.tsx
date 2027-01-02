import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/**
 * The utility title row (docs/PAGE-RULES.md §3): no frame, the page's job starts under it. The
 * h1 and its one line rise in as the page's entrance.
 */
export function HelpTitle({
  title,
  lead,
  children,
  className,
  bare = false,
  id = 'page-h1',
}: {
  title: ReactNode
  lead?: ReactNode
  /** Extra lines under the lead (a date, a status pill row). */
  children?: ReactNode
  className?: string
  /** Render only the inner block, for a caller that brings its own section and column. */
  bare?: boolean
  id?: string
}) {
  const inner = (
    <div className={cn('max-w-3xl animate-rise motion-reduce:animate-none', bare && className)}>
      <h1 id={id} className="max-w-[18ch] font-display text-h1 font-semibold text-balance text-ink">
        {title}
      </h1>
      {lead && <p className="mt-2 max-w-2xl text-body text-ink-body">{lead}</p>}
      {children}
    </div>
  )
  if (bare) return inner
  return (
    <section
      aria-labelledby={id}
      className={cn('mx-auto w-full max-w-wide gutter pt-4 md:pt-6', className)}
    >
      {inner}
    </section>
  )
}
