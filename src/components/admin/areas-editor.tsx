'use client'

import { Check, Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { saveAreasAction } from '@/lib/admin/actions'
import { areaFeeCents } from '@/lib/basket/pricing'
import { cn } from '@/lib/cn'
import { formatUsd } from '@/lib/format'
import type { DeliveryZone } from '@/lib/types'

interface Row {
  /** The saved id, or a temporary key for a community added here. */
  key: string
  id: string | null
  name: string
  fee: string
  active: boolean
}

const fromZone = (zone: DeliveryZone): Row[] =>
  zone.areas.map((a) => ({
    key: a.id,
    id: a.id,
    name: a.name,
    fee: String(a.feeJmd),
    active: a.active,
  }))

const input =
  'min-h-control w-full rounded-md border bg-surface text-small text-ink focus:ring-1 focus:outline-none'
const inputOk = 'border-line-strong focus:border-crimson focus:ring-crimson'
const inputBad = 'border-danger focus:ring-danger'

/**
 * A parish's communities and their delivery fees in J$. Senders pick a community in the
 * basket and pay its fee at today's rate. Changed rows are tinted and saved together.
 */
export function AreasEditor({ zone, jmdPerUsd }: { zone: DeliveryZone; jmdPerUsd: number }) {
  const router = useRouter()
  const [rows, setRows] = useState<Row[]>(() => fromZone(zone))
  const [notice, setNotice] = useState<{ ok: boolean; message: string } | null>(null)
  const [saving, startSaving] = useTransition()
  // After a save the page refreshes with the stored list; show that, not the edited copy.
  const [shown, setShown] = useState(zone)
  if (shown !== zone) {
    setShown(zone)
    setRows(fromZone(zone))
  }
  const saved = new Map(zone.areas.map((a) => [a.id, a]))

  const changed = rows.filter((r) => {
    if (!r.id) return r.name.trim() !== '' || r.fee !== ''
    const a = saved.get(r.id)
    return !a || a.name !== r.name.trim() || String(a.feeJmd) !== r.fee || a.active !== r.active
  })
  // Names must be unique in the parish, ignoring case.
  const nameCount = new Map<string, number>()
  for (const r of rows) {
    const k = r.name.trim().toLowerCase()
    if (k) nameCount.set(k, (nameCount.get(k) ?? 0) + 1)
  }
  const isDuplicate = (r: Row) => (nameCount.get(r.name.trim().toLowerCase()) ?? 0) > 1
  const valid = (r: Row) => r.name.trim() !== '' && !isDuplicate(r) && /^\d{1,6}$/.test(r.fee)
  const canSave = changed.length > 0 && changed.every(valid) && !saving
  const duplicate = rows.find(isDuplicate)

  const update = (key: string, patch: Partial<Row>) => {
    setNotice(null)
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)))
  }

  const add = () => {
    setNotice(null)
    const key = `new-${Date.now()}`
    setRows((rs) => [...rs, { key, id: null, name: '', fee: '', active: true }])
    // Focus the new name field once it renders.
    requestAnimationFrame(() => document.getElementById(`area-name-${key}`)?.focus())
  }

  const save = () =>
    startSaving(async () => {
      const result = await saveAreasAction({
        zoneId: zone.id,
        rows: changed.map((r) => ({
          id: r.id,
          name: r.name.trim(),
          feeJmd: Number(r.fee),
          active: r.active,
        })),
      })
      setNotice(result)
      if (result.ok) router.refresh()
    })

  const hasAreas = zone.areas.length > 0
  const fees = rows.filter((r) => r.active && valid(r)).map((r) => Number(r.fee))

  return (
    <section
      aria-labelledby={`areas-${zone.id}`}
      className="flex flex-col gap-3 border-t border-line pt-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={`areas-${zone.id}`} className="text-body font-semibold text-ink">
          Fee by community
        </h3>
        {fees.length > 0 && (
          <p className="text-small text-ink-muted tabular-nums">
            {rows.filter((r) => r.active).length} delivering, from{' '}
            {formatUsd(areaFeeCents(Math.min(...fees), jmdPerUsd))} to{' '}
            {formatUsd(areaFeeCents(Math.max(...fees), jmdPerUsd))}
          </p>
        )}
      </div>
      <p className="text-small text-ink-muted">
        {hasAreas
          ? `Senders choose their community in the basket and pay its fee, worked out from J$ at today’s rate (J$${jmdPerUsd} = USD$1). The parish fee above is not used.`
          : `Add communities to charge ${zone.parish} by distance instead of one fee. Senders then choose their community in the basket.`}
      </p>

      {rows.length > 0 && (
        <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line">
          {rows.map((r) => {
            const isChanged = changed.includes(r)
            const feeOk = r.fee === '' ? !isChanged : /^\d{1,6}$/.test(r.fee)
            const nameOk = (r.name.trim() !== '' || !isChanged) && !isDuplicate(r)
            return (
              <li
                key={r.key}
                className={cn(
                  'grid grid-cols-[1fr_7rem] items-center gap-x-3 gap-y-1 px-3 py-2 sm:grid-cols-[1fr_8rem_6rem_8rem]',
                  isChanged && 'bg-surface-selected',
                  !r.active && !isChanged && 'text-ink-muted',
                )}
              >
                <label className="min-w-0">
                  <span className="sr-only">Community name</span>
                  <input
                    id={`area-name-${r.key}`}
                    value={r.name}
                    placeholder="Community name"
                    autoComplete="off"
                    aria-invalid={!nameOk || undefined}
                    onChange={(e) => update(r.key, { name: e.target.value })}
                    className={cn(input, 'px-3', nameOk ? inputOk : inputBad)}
                  />
                </label>
                <label className="relative block">
                  <span className="sr-only">Fee for {r.name || 'this community'} in J$</span>
                  <span
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-small text-ink-muted"
                  >
                    J$
                  </span>
                  <input
                    inputMode="numeric"
                    autoComplete="off"
                    value={r.fee}
                    aria-invalid={!feeOk || undefined}
                    onChange={(e) => update(r.key, { fee: e.target.value.replace(/[^\d]/g, '') })}
                    className={cn(
                      input,
                      'pr-3 pl-9 font-semibold tabular-nums',
                      feeOk ? inputOk : inputBad,
                    )}
                  />
                </label>
                <span className="text-small text-ink-muted tabular-nums sm:text-right">
                  {/^\d{1,6}$/.test(r.fee)
                    ? formatUsd(areaFeeCents(Number(r.fee), jmdPerUsd))
                    : '–'}
                </span>
                <label className="flex min-h-control cursor-pointer items-center gap-2 justify-self-end text-small text-ink sm:justify-self-start">
                  <input
                    type="checkbox"
                    checked={r.active}
                    onChange={(e) => update(r.key, { active: e.target.checked })}
                    className="size-4 accent-crimson"
                  />
                  Delivering
                  <span className="sr-only"> to {r.name || 'this community'}</span>
                </label>
              </li>
            )
          })}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" size="sm" variant="ghost" onClick={add}>
          <Plus className="size-icon" aria-hidden />
          Add a community
        </Button>
        <Button type="button" size="sm" variant="outline" disabled={!canSave} onClick={save}>
          {saving
            ? 'Saving…'
            : changed.length
              ? `Save ${changed.length} ${changed.length === 1 ? 'change' : 'changes'}`
              : 'No changes'}
        </Button>
        {changed.length > 0 && !saving && (
          <button
            type="button"
            onClick={() => {
              setRows(fromZone(zone))
              setNotice(null)
            }}
            className="min-h-control text-small font-semibold text-crimson underline-offset-2 hover:underline"
          >
            Undo
          </button>
        )}
        <p
          role="status"
          className={cn(
            'flex items-center gap-1.5 text-small',
            notice?.ok ? 'text-ok' : 'text-danger',
          )}
        >
          {notice?.ok && <Check className="size-icon" aria-hidden />}
          {duplicate
            ? `There are two communities called ${duplicate.name.trim()}.`
            : notice?.message}
        </p>
      </div>
    </section>
  )
}
