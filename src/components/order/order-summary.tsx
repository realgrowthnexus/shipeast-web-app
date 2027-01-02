import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { formatJmd, formatUsd, usdCentsToJmd } from '@/lib/format'

/**
 * Item lines and totals, shared by checkout, payment, confirmation and account order pages: a
 * white card, lines in 14px, the total in the price size with J$ under it (PAGE-RULES §5).
 */
export function OrderSummary({
  lines,
  subtotalCents,
  discountCents,
  taxCents,
  taxPercent,
  deliveryCents,
  totalCents,
  jmdPerUsd,
  parish,
  footer,
  className,
}: {
  lines: { key: string; name: string; quantity: number; totalCents: number }[]
  subtotalCents: number
  discountCents: number
  /** GCT on the items; hidden when 0 (orders placed before GCT was charged). */
  taxCents: number
  taxPercent: number
  deliveryCents: number
  totalCents: number
  jmdPerUsd: number
  parish: string
  footer?: ReactNode
  className?: string
}) {
  const row = 'flex justify-between gap-4'
  return (
    <section
      aria-labelledby="order-summary"
      className={cn(
        'flex flex-col gap-4 rounded-xl border border-line bg-surface p-5 sm:p-7',
        className,
      )}
    >
      <h2 id="order-summary" className="text-h3 font-semibold text-ink">
        Order summary
      </h2>
      <ul className="flex flex-col gap-2 text-small text-ink-body">
        {lines.map((l) => (
          <li key={l.key} className={row}>
            <span className="min-w-0">
              {l.name} <span className="whitespace-nowrap text-ink-muted">× {l.quantity}</span>
            </span>
            <span className="shrink-0 text-ink tabular-nums">{formatUsd(l.totalCents)}</span>
          </li>
        ))}
      </ul>
      <dl className="flex flex-col gap-2 border-t border-line pt-4 text-small text-ink-body">
        <div className={row}>
          <dt>Items</dt>
          <dd className="tabular-nums">{formatUsd(subtotalCents)}</dd>
        </div>
        {discountCents > 0 && (
          <div className={cn(row, 'text-ok')}>
            <dt>Promo discount</dt>
            <dd className="tabular-nums">-{formatUsd(discountCents)}</dd>
          </div>
        )}
        {taxCents > 0 && (
          <div className={row}>
            <dt>GCT ({taxPercent}%) on items</dt>
            <dd className="tabular-nums">{formatUsd(taxCents)}</dd>
          </div>
        )}
        <div className={row}>
          <dt>
            Delivery to {parish}
            {taxCents > 0 && <span className="text-ink-muted"> (no GCT)</span>}
          </dt>
          <dd className="tabular-nums">{formatUsd(deliveryCents)}</dd>
        </div>
        <div className={cn(row, 'mt-1 items-baseline border-t border-line pt-3')}>
          <dt className="text-body font-semibold text-ink">Total</dt>
          <dd className="text-right leading-tight">
            <span className="block text-price font-semibold text-ink tabular-nums">
              {formatUsd(totalCents)}
            </span>
            <span className="mt-0.5 block text-xs text-ink-muted tabular-nums">
              about {formatJmd(usdCentsToJmd(totalCents, jmdPerUsd))}
            </span>
          </dd>
        </div>
      </dl>
      {footer}
    </section>
  )
}
