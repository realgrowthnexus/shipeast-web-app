'use client'

import { MapPin } from 'lucide-react'
import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox, describedBy, Field, Input } from '@/components/ui/field'
import { saveZoneAction } from '@/lib/admin/actions'
import { cn } from '@/lib/cn'
import type { DeliveryZone } from '@/lib/types'
import { AreasEditor } from './areas-editor'

/**
 * One parish: on or off, its fee, minimum order and same-day cut-off. A parish that is
 * delivering also gets its communities, for a fee that depends on the distance.
 */
export function ZoneForm({ zone, jmdPerUsd }: { zone: DeliveryZone; jmdPerUsd: number }) {
  const [state, action, pending] = useActionState(saveZoneAction, null)
  const e = state?.errors ?? {}
  const id = (f: string) => `${f}-${zone.id}`
  const byCommunity = zone.areas.some((a) => a.active)
  return (
    <div
      className={cn(
        'flex flex-col gap-4 rounded-lg border bg-surface p-card',
        zone.active ? 'border-line' : 'border-dashed border-line-hover',
      )}
    >
      <form action={action} noValidate className="flex flex-col gap-4">
        <input type="hidden" name="id" value={zone.id} />
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-h3 text-ink">
            <MapPin className="size-icon text-crimson" aria-hidden />
            {zone.parish}
          </h2>
          <Checkbox name="active" defaultChecked={zone.active} label="Delivering" />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field
            id={id('fee')}
            label="Fee (USD$)"
            help={byCommunity ? 'Not used: charged by community.' : undefined}
            error={e.feeUsd}
          >
            <Input
              {...describedBy(id('fee'), e.feeUsd)}
              name="feeUsd"
              inputMode="decimal"
              defaultValue={(zone.feeCents / 100).toFixed(2)}
            />
          </Field>
          <Field id={id('min')} label="Minimum order (USD$)" error={e.minOrderUsd}>
            <Input
              {...describedBy(id('min'), e.minOrderUsd)}
              name="minOrderUsd"
              inputMode="decimal"
              defaultValue={(zone.minOrderCents / 100).toFixed(2)}
            />
          </Field>
          <Field id={id('cut')} label="Same-day cut-off" error={e.cutoffTime}>
            <Input
              {...describedBy(id('cut'), e.cutoffTime)}
              name="cutoffTime"
              type="time"
              defaultValue={zone.cutoffTime}
            />
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="sm" variant="outline" disabled={pending}>
            {pending ? 'Saving…' : `Save ${zone.parish}`}
          </Button>
          {state && (
            <p role="status" className={cn('text-small', state.ok ? 'text-ok' : 'text-danger')}>
              {state.message}
            </p>
          )}
        </div>
      </form>
      {zone.active && <AreasEditor zone={zone} jmdPerUsd={jmdPerUsd} />}
    </div>
  )
}
