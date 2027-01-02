import {
  Camera,
  ClipboardCheck,
  CreditCard,
  DoorOpen,
  ReceiptText,
  ShoppingCart,
  Truck,
  type LucideIcon,
} from 'lucide-react'
import { Reveal } from '@/components/motion/reveal'
import { TRACKER_STAGES, type TrackerStage } from '@/lib/order-status'

const ICON: Partial<Record<TrackerStage, LucideIcon>> = {
  paid: CreditCard,
  confirmed: ClipboardCheck,
  shopping: ShoppingCart,
  shopped: ReceiptText,
  out_for_delivery: Truck,
  delivered: DoorOpen,
}

/** What each stage means, written for a sender who has not ordered yet. */
const MEANS: Partial<Record<TrackerStage, string>> = {
  paid: 'Your payment is in and we check the order.',
  confirmed: 'The order is checked and a driver is lined up.',
  shopping: 'The driver is in the store, picking your list.',
  shopped: 'Everything is bought and the till receipt is photographed.',
  out_for_delivery: 'The bags are on the way to the door.',
  delivered: 'Handed over, with a photo at the door.',
}

/** Stages that come with a photo the sender can open. */
const PROOF: Partial<Record<TrackerStage, string>> = {
  shopped: 'Till receipt photo',
  delivered: 'Photo at the door',
}

/**
 * The tracker's stages (from `order-status.ts`) drawn as one line, so a sender knows what
 * each update means before the first one arrives. A real sequence, so the stages are numbered.
 */
export function OrderJourney({
  title = 'What you will see as your order moves',
}: {
  title?: string
}) {
  const stages = TRACKER_STAGES.filter((s) => s.key in ICON)
  return (
    <section aria-labelledby="order-journey" className="border-y border-line bg-surface">
      <div className="mx-auto max-w-wide gutter py-10 md:py-12">
        <Reveal y={0} className="max-w-2xl">
          <h2 id="order-journey" className="font-display text-title font-semibold">
            {title}
          </h2>
          <p className="mt-1 text-small text-ink-body">
            Each step lands on the same tracking link, with an email at the big moments.
          </p>
        </Reveal>
        <ol className="relative mt-8 grid gap-6 lg:grid-cols-6 lg:gap-4">
          <span
            aria-hidden
            className="absolute top-5.5 right-[8%] left-[8%] hidden border-t-2 border-dashed border-line-hover lg:block"
          />
          {stages.map((s, i) => {
            const Icon = ICON[s.key]!
            const proof = PROOF[s.key]
            const last = i === stages.length - 1
            return (
              <Reveal
                as="li"
                key={s.key}
                delay={i * 0.07}
                className="relative flex gap-4 lg:flex-col lg:items-center lg:text-center"
              >
                {!last && (
                  <span
                    aria-hidden
                    className="absolute top-11 -bottom-6 left-5.5 border-l-2 border-dashed border-line-hover lg:hidden"
                  />
                )}
                <span
                  className={
                    last
                      ? 'z-raised grid size-11 shrink-0 place-items-center rounded-full bg-crimson text-on-dark'
                      : 'z-raised grid size-11 shrink-0 place-items-center rounded-full border-2 border-crimson bg-surface text-crimson'
                  }
                >
                  <Icon className="size-icon" strokeWidth={1.75} aria-hidden />
                </span>
                <div>
                  <h3 className="font-display text-body font-semibold text-ink">
                    <span className="text-ink-muted">{i + 1}. </span>
                    {s.label}
                  </h3>
                  <p className="mt-1 text-small text-ink-body">{MEANS[s.key]}</p>
                  {proof && (
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-ink">
                      <Camera className="size-icon-sm" aria-hidden />
                      {proof}
                    </p>
                  )}
                </div>
              </Reveal>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
