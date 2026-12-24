'use client'

import { Check, RotateCcw, Search } from 'lucide-react'
import Image from 'next/image'
import { useMemo, useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { savePricesAction } from '@/lib/admin/actions'
import { type PricingRules, STALE_AFTER_DAYS, usdCentsFromJmd } from '@/lib/admin/pricing'
import { cn } from '@/lib/cn'
import { formatUsd } from '@/lib/format'
import type { ProductStatus } from '@/lib/types'

export interface PriceRow {
  id: string
  name: string
  size: string
  department: string
  /** The store's name (PriceSmart or Gibbo Trading). */
  store: string
  image: string | null
  jmd: number
  usdCents: number
  status: ProductStatus
  /** Days since the price was checked at the store. */
  checkedDays: number
}

interface Edit {
  jmd: string
  status: ProductStatus
  checked: boolean
}

const statusLabel: Record<ProductStatus, string> = {
  visible: 'On sale',
  out_of_stock: 'Out of stock',
  hidden: 'Hidden',
}

/**
 * The prices grid. Type the J$ shelf price and the USD price the shop will charge shows beside
 * it at once, from the same formula the server saves with. Changed rows are tinted and one
 * save bar sends only those rows; the server checks and converts them again.
 */
/** Rows drawn at once: 5,000+ inputs would freeze a phone. Find or filter to narrow. */
const ROW_LIMIT = 200

export function PricesGrid({ rows, rules }: { rows: PriceRow[]; rules: PricingRules }) {
  const [edits, setEdits] = useState<Record<string, Edit>>({})
  const [query, setQuery] = useState('')
  const [department, setDepartment] = useState('')
  const [store, setStore] = useState('')
  const [limit, setLimit] = useState(ROW_LIMIT)
  const [only, setOnly] = useState<'all' | 'changed' | 'stale' | 'out'>('all')
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null)
  const [saving, startSaving] = useTransition()

  const stores = useMemo(() => [...new Set(rows.map((r) => r.store))].filter(Boolean), [rows])
  const departments = useMemo(
    () =>
      [...new Set(rows.filter((r) => !store || r.store === store).map((r) => r.department))]
        .filter(Boolean)
        .sort(),
    [rows, store],
  )

  const current = (r: PriceRow): Edit =>
    edits[r.id] ?? { jmd: String(r.jmd), status: r.status, checked: false }

  const isChanged = (r: PriceRow) => {
    const e = edits[r.id]
    return Boolean(e && (Number(e.jmd) !== r.jmd || e.status !== r.status || e.checked))
  }

  const changed = rows.filter(isChanged)
  const invalid = changed.filter((r) => !validJmd(current(r).jmd))

  const needle = query.trim().toLowerCase()
  const visible = rows.filter((r) => {
    if (needle && !`${r.name} ${r.size}`.toLowerCase().includes(needle)) return false
    if (store && r.store !== store) return false
    if (department && r.department !== department) return false
    if (only === 'changed') return isChanged(r)
    if (only === 'stale') return r.status !== 'hidden' && r.checkedDays > STALE_AFTER_DAYS
    if (only === 'out') return r.status !== 'visible'
    return true
  })

  function update(r: PriceRow, patch: Partial<Edit>) {
    setNotice(null)
    setEdits((all) => ({ ...all, [r.id]: { ...current(r), ...patch } }))
  }

  function save() {
    const payload = changed.map((r) => {
      const e = current(r)
      return { id: r.id, priceJmd: Number(e.jmd), status: e.status, checked: e.checked }
    })
    startSaving(async () => {
      const result = await savePricesAction(payload)
      setNotice({ ok: result.ok, text: result.message })
      if (result.ok) setEdits({})
    })
  }

  return (
    <div className="flex flex-col gap-4 pb-28">
      <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Find a product</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-icon -translate-y-1/2 text-ink-muted"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setLimit(ROW_LIMIT)
            }}
            placeholder="Find a product"
            className="min-h-control w-full rounded-md border border-line-strong bg-surface pr-3 pl-10 text-small text-ink focus:border-crimson focus:ring-1 focus:ring-crimson focus:outline-none"
          />
        </label>
        {stores.length > 1 && (
          <label className="flex items-center gap-2 text-small text-ink-muted">
            <span className="shrink-0">Store</span>
            <select
              value={store}
              onChange={(e) => {
                setStore(e.target.value)
                setDepartment('')
                setLimit(ROW_LIMIT)
              }}
              className="min-h-control rounded-md border border-line-strong bg-surface px-3 text-small text-ink focus:border-crimson focus:outline-none"
            >
              <option value="">Both</option>
              {stores.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        )}
        <label className="flex items-center gap-2 text-small text-ink-muted">
          <span className="shrink-0">Department</span>
          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value)
              setLimit(ROW_LIMIT)
            }}
            className="min-h-control rounded-md border border-line-strong bg-surface px-3 text-small text-ink focus:border-crimson focus:outline-none"
          >
            <option value="">All</option>
            {departments.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <div role="group" aria-label="Show" className="flex flex-wrap gap-1">
          {(
            [
              ['all', 'All'],
              ['stale', 'Needs a check'],
              ['out', 'Not on sale'],
              ['changed', `Changed${changed.length ? ` (${changed.length})` : ''}`],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={only === value}
              onClick={() => setOnly(value)}
              className={cn(
                'min-h-control rounded-md px-3 text-small font-medium transition-colors duration-150',
                only === value
                  ? 'bg-ink text-on-dark'
                  : 'bg-surface-muted text-ink-body hover:bg-surface-strong',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-small text-ink-muted" aria-live="polite">
        {visible.length} of {rows.length} products
        {visible.length > limit && `, the first ${limit} shown`}. Prices convert at J$
        {rules.jmdPerUsd} = USD$1
        {rules.markupPercent ? ` with a ${rules.markupPercent}% markup` : ', no markup yet'}.
      </p>

      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <table className="w-full border-collapse text-small">
          <thead className="hidden bg-surface-muted text-left text-xs font-semibold text-ink-muted md:table-header-group">
            <tr>
              <th scope="col" className="px-4 py-3">
                Product
              </th>
              <th scope="col" className="w-40 px-3 py-3">
                Shelf price (J$)
              </th>
              <th scope="col" className="w-28 px-3 py-3 text-right">
                Shop charges
              </th>
              <th scope="col" className="w-40 px-3 py-3">
                Stock
              </th>
              <th scope="col" className="w-44 px-3 py-3">
                Last checked
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.slice(0, limit).map((r) => {
              const e = current(r)
              const ok = validJmd(e.jmd)
              const usd = ok ? usdCentsFromJmd(Number(e.jmd), rules) : null
              const dirty = isChanged(r)
              const stale = r.status !== 'hidden' && r.checkedDays > STALE_AFTER_DAYS && !e.checked
              const fieldId = `jmd-${r.id}`
              return (
                <tr
                  key={r.id}
                  className={cn(
                    'grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 border-t border-line p-3 first:border-t-0 md:table-row md:p-0',
                    dirty && 'bg-surface-selected',
                  )}
                >
                  <th scope="row" className="col-span-2 text-left font-normal md:px-4 md:py-2.5">
                    <span className="flex items-center gap-3">
                      <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-md bg-surface-muted">
                        {r.image ? (
                          <Image
                            src={r.image}
                            alt=""
                            fill
                            sizes="40px"
                            unoptimized
                            className="object-contain p-0.5"
                          />
                        ) : null}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-ink">{r.name}</span>
                        <span className="block truncate text-xs text-ink-muted">
                          {[r.size, r.store, r.department].filter(Boolean).join(', ')}
                        </span>
                      </span>
                    </span>
                  </th>
                  <td className="md:px-3 md:py-2.5">
                    <label
                      htmlFor={fieldId}
                      className="mb-1 block text-xs text-ink-muted md:sr-only"
                    >
                      Shelf price (J$) for {r.name}
                    </label>
                    <span className="relative block">
                      <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted">
                        J$
                      </span>
                      <input
                        id={fieldId}
                        inputMode="numeric"
                        autoComplete="off"
                        value={e.jmd}
                        aria-invalid={!ok || undefined}
                        onChange={(ev) => update(r, { jmd: ev.target.value.replace(/[^\d]/g, '') })}
                        className={cn(
                          'min-h-control w-full rounded-md border bg-surface pr-3 pl-9 text-small font-semibold text-ink tabular-nums focus:ring-1 focus:outline-none',
                          ok
                            ? 'border-line-strong focus:border-crimson focus:ring-crimson'
                            : 'border-danger focus:ring-danger',
                        )}
                      />
                    </span>
                  </td>
                  <td className="self-end text-right md:px-3 md:py-2.5">
                    <span className="block text-xs text-ink-muted md:hidden">Shop charges</span>
                    <span
                      className={cn('font-semibold tabular-nums', ok ? 'text-ink' : 'text-danger')}
                    >
                      {usd === null ? 'Check' : formatUsd(usd)}
                    </span>
                    {dirty && usd !== null && usd !== r.usdCents && (
                      <span className="block text-xs text-ink-muted tabular-nums">
                        was {formatUsd(r.usdCents)}
                      </span>
                    )}
                  </td>
                  <td className="md:px-3 md:py-2.5">
                    <label className="sr-only" htmlFor={`st-${r.id}`}>
                      Stock for {r.name}
                    </label>
                    <select
                      id={`st-${r.id}`}
                      value={e.status}
                      onChange={(ev) => update(r, { status: ev.target.value as ProductStatus })}
                      className={cn(
                        'min-h-control w-full rounded-md border border-line-strong bg-surface px-2.5 text-small focus:border-crimson focus:outline-none',
                        e.status === 'visible' ? 'text-ink' : 'font-medium text-warn',
                      )}
                    >
                      {Object.entries(statusLabel).map(([v, l]) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="md:px-3 md:py-2.5">
                    <label className="flex min-h-control cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={e.checked}
                        onChange={(ev) => update(r, { checked: ev.target.checked })}
                        className="size-4 accent-crimson"
                      />
                      <span
                        className={cn(
                          'text-xs',
                          stale ? 'font-medium text-warn' : 'text-ink-muted',
                        )}
                      >
                        {e.checked
                          ? 'Checked today'
                          : r.checkedDays === 0
                            ? 'Today'
                            : `${r.checkedDays} day${r.checkedDays === 1 ? '' : 's'} ago`}
                        <span className="sr-only"> (tick if you checked it today)</span>
                      </span>
                    </label>
                  </td>
                </tr>
              )
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">
                  No products match. Clear the search or pick another filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {visible.length > limit && (
        <Button
          type="button"
          variant="secondary"
          className="self-center"
          onClick={() => setLimit((n) => n + ROW_LIMIT)}
        >
          Show {Math.min(ROW_LIMIT, visible.length - limit)} more
        </Button>
      )}

      <div
        className={cn(
          'fixed inset-x-0 bottom-0 z-overlay border-t border-line bg-surface px-4 py-3 shadow-lg transition-transform duration-250 ease-out-soft motion-reduce:transition-none lg:left-64',
          changed.length || notice ? 'translate-y-0' : 'translate-y-full',
        )}
      >
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3">
          <p
            role="status"
            className={cn(
              'flex items-center gap-2 text-small',
              notice ? (notice.ok ? 'text-ok' : 'text-danger') : 'text-ink',
            )}
          >
            {notice?.ok && <Check className="size-icon" aria-hidden />}
            {notice && !changed.length
              ? notice.text
              : invalid.length
                ? `${invalid.length} price${invalid.length === 1 ? '' : 's'} need a whole J$ amount above 0.`
                : `${changed.length} change${changed.length === 1 ? '' : 's'} not saved yet.`}
          </p>
          {changed.length > 0 && (
            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setEdits({})}
                disabled={saving}
              >
                <RotateCcw aria-hidden />
                Undo all
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={save}
                disabled={saving || invalid.length > 0}
              >
                {saving
                  ? 'Saving…'
                  : `Save ${changed.length} change${changed.length === 1 ? '' : 's'}`}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function validJmd(value: string) {
  const n = Number(value)
  return value !== '' && Number.isInteger(n) && n >= 1 && n <= 10_000_000
}
