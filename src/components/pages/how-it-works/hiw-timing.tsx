import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Stagger, StaggerItem } from '@/components/motion/reveal'
import { actionLink, arrow, card } from '@/components/ui/kit'
import { PageSection } from '@/components/ui/page-section'
import { formatClockTime, formatFee } from '@/lib/format'
import { ORDER_STATUS } from '@/lib/order-status'
import type { DeliveryZone } from '@/lib/types'

/** Worded from the delivery policy ("If nobody is home"): no more. */
export const nobodyHome = [
  'The driver calls the number you gave.',
  'They wait a reasonable time.',
  'If they still can’t deliver, we contact you to arrange another try.',
]

/**
 * When it arrives (PLAN-B §1 row 6): the live cut-off as two tiles and the parish fees in one
 * card; what happens if nobody is home, in order, in the other.
 */
export function HiwTiming({
  zones,
  earliestCutoff,
  bankTransfer,
  hoursToPay,
}: {
  zones: DeliveryZone[]
  earliestCutoff: string | null
  bankTransfer: boolean
  hoursToPay: number
}) {
  const cut = earliestCutoff ? formatClockTime(earliestCutoff) : null
  const failed = ORDER_STATUS.failed_delivery
  return (
    <PageSection
      id="timing"
      title="When it arrives"
      sub="Jamaica time. Delivery times are estimates."
    >
      <Stagger className="grid gap-3 sm:gap-4 md:grid-cols-2">
        <StaggerItem className={`${card} flex flex-col p-5 sm:p-7`}>
          <h3 className="text-body font-semibold text-ink">
            {cut ? `Order by ${cut} for same-day delivery` : 'Delivery days'}
          </h3>
          {cut && (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <p className="rounded-lg bg-surface-muted px-4 py-3">
                <span className="block text-xs text-ink-muted">Paid before {cut}</span>
                <span className="block text-small font-semibold text-ink">We aim for today</span>
              </p>
              <p className="rounded-lg border border-line px-4 py-3">
                <span className="block text-xs text-ink-muted">Paid after {cut}</span>
                <span className="block text-small font-semibold text-ink">The next day</span>
              </p>
            </div>
          )}
          {zones.length > 0 && (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {zones.map((z) => (
                <li key={z.id} className="flex justify-between gap-3 py-2.5 text-small">
                  <span className="font-semibold text-ink">{z.parish}</span>
                  <span className="text-ink-body tabular-nums">Delivery {formatFee(z)}</span>
                </li>
              ))}
            </ul>
          )}
          {bankTransfer && (
            <p className="mt-4 text-small text-ink-muted">
              Paying by bank transfer? Send it within {hoursToPay} hours; we shop once it arrives.
            </p>
          )}
          <Link href="/delivery" className={`${actionLink} mt-auto pt-3`}>
            All areas and fees
            <ArrowRight className={arrow} aria-hidden />
          </Link>
        </StaggerItem>

        <StaggerItem className={`${card} flex flex-col p-5 sm:p-7`}>
          <h3 id="nobody-home" className="scroll-mt-header text-body font-semibold text-ink">
            If nobody is home
          </h3>
          <ol className="mt-4 space-y-3">
            {nobodyHome.map((step, i) => (
              <li key={step} className="flex items-center gap-3 text-small text-ink-body">
                <span
                  aria-hidden
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-semibold text-crimson tabular-nums"
                >
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-small text-ink-muted">
            Your tracking page then shows &ldquo;{failed.label}&rdquo;.
          </p>
          <Link href="/legal/delivery" className={`${actionLink} mt-auto pt-3`}>
            Read the delivery policy
            <ArrowRight className={arrow} aria-hidden />
          </Link>
        </StaggerItem>
      </Stagger>
    </PageSection>
  )
}
