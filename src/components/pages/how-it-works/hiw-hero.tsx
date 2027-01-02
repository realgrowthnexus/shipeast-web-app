import { ArrowRight, Camera, Check } from 'lucide-react'
import Link from 'next/link'
import { CutoffNote } from '@/components/site/cutoff-note'
import { StockPhoto } from '@/components/site/stock-photo'
import { HeroFrame } from '@/components/ui/page-section'
import { arrow, btn } from '@/components/ui/kit'
import { formatClockTime } from '@/lib/format'
import { EXAMPLE_TIMES } from '@/lib/how-it-works'

/**
 * The opening (docs/pages-v4/PLAN-B-guides.md §1): an oxblood editorial split. The promise and
 * two ways in on the left; on the right the bags at the door, framed, with the example order's
 * tracking card settling on top of it. The page's one orchestrated moment.
 */
export function HiwHero({ earliestCutoff }: { earliestCutoff: string | null }) {
  const paid = formatClockTime(EXAMPLE_TIMES.paid ?? '09:12')
  const shopped = formatClockTime(EXAMPLE_TIMES.shopped ?? '11:48')
  return (
    <HeroFrame id="hiw-title" tone="oxblood" className="grid lg:min-h-[26rem] lg:grid-cols-12">
      <div className="flex animate-rise flex-col justify-center px-6 pt-8 pb-8 sm:px-10 sm:pt-10 lg:col-span-7 lg:py-12 lg:pr-6 xl:pl-14">
        <h1 id="hiw-title" className="max-w-[18ch] font-display text-h1 font-semibold text-balance">
          Follow one order from your phone to their door
        </h1>
        <p className="mt-4 max-w-md text-body text-on-oxblood-muted">
          You pay in US dollars. Our driver buys it in Jamaica and delivers it, with a photo of the
          till receipt and one at the door.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link href="/shop" className={`group ${btn.onDark} ${btn.lg}`}>
            Start shopping
            <ArrowRight className={arrow} aria-hidden />
          </Link>
          <Link href="/track" className={`${btn.outlineOnDark} ${btn.lg}`}>
            Track an order
          </Link>
        </div>
        {earliestCutoff && (
          <CutoffNote cutoff={earliestCutoff} tone="onDark" className="mt-6 max-w-md" />
        )}
      </div>

      <div className="relative px-5 pb-5 sm:px-10 sm:pb-10 lg:col-span-5 lg:py-10 lg:pr-10 lg:pl-0">
        <div className="relative h-full animate-settle [animation-delay:140ms] motion-reduce:animate-none">
          <StockPhoto
            name="homeStepToDoor"
            preload
            sizes="(min-width: 1024px) 480px, 92vw"
            className="photo-loading aspect-[4/3] rounded-xl sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[22rem]"
          />
          <div
            role="img"
            aria-label={`Example tracking card: out for delivery. Paid at ${paid}, shopped at ${shopped}, receipt photo sent.`}
            className="absolute bottom-3 left-3 w-60 animate-settle rounded-lg bg-surface p-4 text-ink shadow-float [animation-delay:260ms] motion-reduce:animate-none sm:bottom-4 sm:left-4"
          >
            <div aria-hidden>
              <p className="flex items-center gap-2 text-small font-semibold">
                <span className="size-2 rounded-full bg-signal" />
                Out for delivery
              </p>
              <ul className="mt-2 space-y-1 border-t border-line pt-2 text-xs text-ink-body tabular-nums">
                <li className="flex items-center gap-2">
                  <Check className="size-icon-sm shrink-0 text-ok" />
                  <span className="flex-1">Paid</span>
                  {paid}
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-icon-sm shrink-0 text-ok" />
                  <span className="flex-1">Shopped</span>
                  {shopped}
                </li>
                <li className="flex items-center gap-2">
                  <Camera className="size-icon-sm shrink-0 text-crimson" />
                  Receipt photo sent
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </HeroFrame>
  )
}
