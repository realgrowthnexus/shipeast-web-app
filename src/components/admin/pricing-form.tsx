'use client'

import { useActionState, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox, describedBy, Field, Input } from '@/components/ui/field'
import { savePricingAction } from '@/lib/admin/actions'
import { usdCentsFromJmd } from '@/lib/admin/pricing'
import { cn } from '@/lib/cn'
import { formatCount, formatJmd, formatUsd } from '@/lib/format'

/**
 * The exchange rate, markup and GCT, with a live example so the effect on the shop is plain before
 * saving: "a J$1,000 shelf item sells for USD$6.25".
 */
export function PricingForm({
  jmdPerUsd,
  markupPercent,
  taxPercent,
  repriceable,
}: {
  jmdPerUsd: number
  markupPercent: number
  taxPercent: number
  /** How many products have a J$ price and will be repriced. */
  repriceable: number
}) {
  const [state, action, pending] = useActionState(savePricingAction, null)
  const [rate, setRate] = useState(String(jmdPerUsd))
  const [markup, setMarkup] = useState(String(markupPercent))
  const e = state?.errors ?? {}
  const r = Number(rate)
  const m = Number(markup)
  const preview =
    r >= 50 && r <= 400 && m >= 0 && m <= 200
      ? usdCentsFromJmd(1000, { jmdPerUsd: r, markupPercent: m })
      : null

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Field
          id="jmdPerUsd"
          label="Exchange rate (J$ per USD$1)"
          help="The Bank of Jamaica rate moves daily. Update it here when it changes."
          error={e.jmdPerUsd}
        >
          <Input
            {...describedBy('jmdPerUsd', e.jmdPerUsd)}
            name="jmdPerUsd"
            inputMode="decimal"
            value={rate}
            onChange={(ev) => setRate(ev.target.value)}
          />
        </Field>
        <Field
          id="markupPercent"
          label="Markup (%)"
          help="Added to the J$ shelf price before converting. 0 means you charge the shelf price."
          error={e.markupPercent}
        >
          <Input
            {...describedBy('markupPercent', e.markupPercent)}
            name="markupPercent"
            inputMode="decimal"
            value={markup}
            onChange={(ev) => setMarkup(ev.target.value)}
          />
        </Field>
        <Field
          id="taxPercent"
          label="GCT (%)"
          help="Added at checkout on the items, after any promo. Never on delivery."
          error={e.taxPercent}
        >
          <Input
            {...describedBy('taxPercent', e.taxPercent)}
            name="taxPercent"
            inputMode="decimal"
            defaultValue={String(taxPercent)}
          />
        </Field>
      </div>

      <p
        className="rounded-lg bg-surface-muted px-4 py-3 text-small text-ink-body"
        aria-live="polite"
      >
        {preview === null ? (
          'Enter a rate between 50 and 400 and a markup between 0% and 200% to see an example.'
        ) : (
          <>
            A {formatJmd(1000)} shelf item will sell for{' '}
            <strong className="font-semibold text-ink tabular-nums">{formatUsd(preview)}</strong>.
          </>
        )}
      </p>

      <Checkbox
        name="reprice"
        defaultChecked
        label={`Reprice all ${formatCount(repriceable)} products now at this rate and markup`}
      />

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving…' : 'Save rate, markup and GCT'}
        </Button>
        {state && (
          <p role="status" className={cn('text-small', state.ok ? 'text-ok' : 'text-danger')}>
            {state.message}
          </p>
        )}
      </div>
    </form>
  )
}
