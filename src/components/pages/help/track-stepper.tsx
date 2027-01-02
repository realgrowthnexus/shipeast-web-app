import {
  Check,
  CircleCheckBig,
  ClipboardCheck,
  CreditCard,
  DoorOpen,
  ReceiptText,
  ShoppingCart,
  Truck,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatDate, formatDateTime, formatTime } from '@/lib/format'
import { ORDER_STATUS, TRACKER_STAGES, trackerIndex, type TrackerStage } from '@/lib/order-status'
import type { OrderStatus } from '@/lib/types'

const ICON: Record<TrackerStage, LucideIcon> = {
  paid: CreditCard,
  confirmed: ClipboardCheck,
  shopping: ShoppingCart,
  shopped: ReceiptText,
  out_for_delivery: Truck,
  delivered: DoorOpen,
  closed: CircleCheckBig,
}

/**
 * The live tracker for one order (pages v4, docs/pages-v4/PLAN-C-content.md §1.6): the seven
 * stages in one line from md (a column on phones). Reached stages are crimson discs with a tick,
 * the current one a white disc with a crimson ring and a live dot, the rest grey. It does the
 * OrderJourney's job on this page with the real order's state. The stages are a real sequence,
 * so it is an ordered list.
 */
export function TrackStepper({
  status,
  times = {},
}: {
  status: OrderStatus
  times?: Partial<Record<TrackerStage, string>>
}) {
  const current = trackerIndex(status)
  const count = TRACKER_STAGES.length
  // One day for every step (the usual case): show the times alone, and the date once.
  const days = new Set(Object.values(times).map((t) => formatDate(t!)))
  const sameDay = days.size === 1
  const when = (t: string) => (sameDay ? formatTime(t) : formatDateTime(t))
  return (
    <div className="relative">
      {/* The rail behind the discs from md: grey, then crimson up to the current stage. */}
      <span
        aria-hidden
        className="absolute top-5 hidden h-0.5 bg-line md:block"
        style={{ left: `${50 / count}%`, right: `${50 / count}%` }}
      />
      {current > 0 && (
        <span
          aria-hidden
          className="absolute top-5 hidden h-0.5 bg-crimson md:block"
          style={{
            left: `${50 / count}%`,
            width: `${(Math.min(current, count - 1) / count) * 100}%`,
          }}
        />
      )}
      <ol className="grid md:grid-cols-7 md:gap-2">
        {TRACKER_STAGES.map((stage, i) => {
          const done =
            i < current || (i === current && (status === 'closed' || status === 'delivered'))
          const active = i === current && !done
          const Icon = ICON[stage.key]
          const last = i === count - 1
          return (
            <li
              key={stage.key}
              aria-current={active ? 'step' : undefined}
              className="relative flex gap-4 pb-5 last:pb-0 md:flex-col md:items-center md:gap-2.5 md:pb-0 md:text-center"
            >
              {!last && (
                <span
                  aria-hidden
                  className={cn(
                    'absolute top-10 bottom-0 left-[19px] w-0.5 md:hidden',
                    i < current ? 'bg-crimson' : 'bg-line',
                  )}
                />
              )}
              <span
                className={cn(
                  'relative z-raised grid size-10 shrink-0 place-items-center rounded-full border-2',
                  done && 'border-crimson bg-crimson text-on-dark',
                  active && 'border-crimson bg-surface text-crimson',
                  !done && !active && 'border-line bg-surface text-ink-muted',
                )}
              >
                {done ? (
                  <Check className="size-icon" strokeWidth={2.5} aria-hidden />
                ) : (
                  <Icon className="size-icon" strokeWidth={1.75} aria-hidden />
                )}
                {active && (
                  <span className="absolute -top-0.5 -right-0.5 grid size-3 place-items-center rounded-full bg-surface">
                    <span className="live-dot text-signal" aria-hidden />
                  </span>
                )}
              </span>
              <span className="flex flex-col pt-2 md:pt-0">
                <span
                  className={cn(
                    'text-small font-semibold',
                    done || active ? 'text-ink' : 'text-ink-muted',
                  )}
                >
                  {stage.label}
                  {active && <span className="sr-only"> (current step)</span>}
                  {done && <span className="sr-only"> (done)</span>}
                </span>
                {times[stage.key] && (
                  <span className="text-xs text-ink-muted tabular-nums">
                    {when(times[stage.key]!)}
                  </span>
                )}
                {active && (
                  <span className="mt-0.5 text-small text-ink-body md:hidden">
                    {ORDER_STATUS[status].senderText}
                  </span>
                )}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
