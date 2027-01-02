import { ArrowRight, MapPin } from 'lucide-react'
import Link from 'next/link'
import { Reveal } from '@/components/motion/reveal'
import { CutoffNote } from '@/components/site/cutoff-note'
import { StockPhoto } from '@/components/site/stock-photo'
import { formatFee } from '@/lib/format'
import type { DeliveryZone } from '@/lib/types'

/**
 * Where we deliver (docs/home-v4/PLAN.md), the last ask on the page: one calm white card with
 * the parishes and their fees, the live cut-off and the way into the shop, beside the bags on a
 * kitchen counter. It replaces the green band and the closing block, which repeated the hero.
 */
export function HomeDelivery({
  zones,
  parishList,
  cutoff,
}: {
  zones: DeliveryZone[]
  parishList: string
  cutoff: string | null
}) {
  if (!zones.length) return null
  return (
    <section aria-labelledby="home-delivery" className="mx-auto max-w-wide gutter py-12 md:py-16">
      <Reveal
        y={0}
        className="grid overflow-hidden rounded-2xl border border-line bg-surface lg:grid-cols-12"
      >
        <div className="p-6 sm:p-8 lg:col-span-7 lg:p-12">
          <h2 id="home-delivery" className="font-display text-title font-semibold text-balance">
            Delivering in {parishList.replace(/St\. /g, 'St.\u00a0')}
          </h2>
          <p className="mt-2 max-w-md text-body text-ink-body">
            Our own drivers shop and deliver. Times are estimates; more parishes are coming.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {zones.map((z) => (
              <li key={z.id} className="flex items-center gap-3 rounded-xl bg-page px-4 py-3.5">
                <MapPin className="size-icon shrink-0 text-crimson" aria-hidden />
                <span className="min-w-0">
                  <span className="block text-small font-semibold text-ink">{z.parish}</span>
                  <span className="block text-small text-ink-muted tabular-nums">
                    Delivery {formatFee(z)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          {cutoff && <CutoffNote cutoff={cutoff} className="mt-6 max-w-md" />}
          <div className="mt-8 flex flex-col gap-x-6 gap-y-2 sm:flex-row sm:items-center">
            <Link
              href="/shop"
              className="btn-slide inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-crimson px-6 text-small font-semibold text-on-dark [--slide:var(--color-crimson-deep)] active:translate-y-px"
            >
              Start shopping
              <ArrowRight className="size-icon" aria-hidden />
            </Link>
            <Link
              href="/delivery"
              className="inline-flex min-h-control items-center justify-center text-small font-semibold text-crimson underline-offset-4 hover:underline"
            >
              All areas and fees
            </Link>
          </div>
        </div>
        <StockPhoto
          name="homeBags"
          alt=""
          sizes="(min-width: 1024px) 500px, 100vw"
          className="photo-loading aspect-[16/10] rounded-none lg:col-span-5 lg:aspect-auto lg:h-full"
        />
      </Reveal>
    </section>
  )
}
