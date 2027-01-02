'use client'

import { Search } from 'lucide-react'
import Link from 'next/link'
import { useId, useMemo, useState } from 'react'
import { btn, field } from '@/components/ui/kit'
import { cn } from '@/lib/cn'

/** Phones show this many communities until "Show all" is pressed. */
const PHONE_ROWS = 10

export interface CommunityFee {
  id: string
  name: string
  /** The fee in US cents at today's rate, worked out on the server. */
  usd: string
  /** The community's own J$ fee, formatted. */
  jmd: string
}

/**
 * One parish's communities and their fees, with a search field above (PLAN-B §2 row 2). The
 * full list is server-rendered, so it works without JavaScript; typing narrows it.
 */
export function CommunityFees({ parish, rows }: { parish: string; rows: CommunityFee[] }) {
  const [query, setQuery] = useState('')
  const [all, setAll] = useState(false)
  const id = useId()
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? rows.filter((r) => r.name.toLowerCase().includes(q)) : rows
  }, [query, rows])

  return (
    <div>
      <label htmlFor={id} className="block text-small font-semibold text-ink">
        Find a community in {parish}
      </label>
      <div className="relative mt-2 max-w-md">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-icon -translate-y-1/2 text-ink-muted"
          aria-hidden
        />
        <input
          id={id}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="For example, Yallahs"
          autoComplete="off"
          className={`${field} pl-11`}
        />
      </div>
      <p className="sr-only" aria-live="polite">
        {query ? `${shown.length} ${shown.length === 1 ? 'community' : 'communities'} found` : ''}
      </p>
      {shown.length > 0 ? (
        <ul className="mt-5 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((r, i) => (
            <li
              key={r.id}
              className={cn(
                'flex items-baseline justify-between gap-3 border-b border-line py-2.5',
                !all && !query && i >= PHONE_ROWS && 'max-sm:hidden',
              )}
            >
              <span className="text-small text-ink">{r.name}</span>
              <span className="shrink-0 text-right">
                <span className="text-small font-semibold text-ink tabular-nums">{r.usd}</span>
                <span className="ml-2 text-xs text-ink-muted tabular-nums">{r.jmd}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {shown.length > PHONE_ROWS && !all && !query && (
        <button
          type="button"
          onClick={() => setAll(true)}
          className={`${btn.soft} mt-4 w-full sm:hidden`}
        >
          Show all {rows.length} communities
        </button>
      )}
      {shown.length === 0 && (
        <p className="mt-5 rounded-lg bg-surface-muted px-4 py-3 text-small text-ink-body">
          No community called &ldquo;{query.trim()}&rdquo; in {parish}.{' '}
          <Link
            href="/contact"
            className="font-semibold text-crimson underline-offset-4 hover:underline"
          >
            Message us
          </Link>{' '}
          and we&rsquo;ll tell you if we can reach it.
        </p>
      )}
    </div>
  )
}
