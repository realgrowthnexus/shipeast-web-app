import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal'
import { StockPhoto } from '@/components/site/stock-photo'
import type { BasketSummary } from '@/lib/data/site'
import { formatJmd, formatUsd, usdCentsToJmd } from '@/lib/format'
import { basketPhotos } from '@/lib/stock-photos'
import { HomeAddButton } from './add-button'

/**
 * Ready-made baskets (docs/home-v4/PLAN.md): the photo with its price, the name, the count and
 * the saving, and one add button. The contents live on the basket's own page. Only baskets we
 * can buy today reach this list (`pickFeaturedBaskets`).
 */
export function HomeBaskets({
  baskets,
  jmdPerUsd,
}: {
  baskets: BasketSummary[]
  jmdPerUsd: number
}) {
  return (
    <section aria-labelledby="home-baskets" className="mx-auto max-w-wide gutter pt-12 md:pt-16">
      <div>
        <Reveal y={0}>
          <div className="flex items-center justify-between gap-4">
            <h2 id="home-baskets" className="font-display text-title font-semibold">
              Ready-made baskets
            </h2>
            <Link
              href="/baskets"
              className="inline-flex min-h-control shrink-0 items-center gap-1 text-small font-semibold text-crimson underline-offset-4 hover:underline"
            >
              <span className="sm:hidden">
                See all<span className="sr-only"> baskets</span>
              </span>
              <span className="hidden sm:inline">All baskets</span>
              <ArrowRight className="size-icon" aria-hidden />
            </Link>
          </div>
          <p className="mt-1 text-small text-ink-muted">
            One price, added in a tap. Add a gift note at checkout.
          </p>
        </Reveal>

        <Stagger className="bleed-gutter mt-6 rail scroll-px-[clamp(1rem,0.422rem+2.465vw,2rem)] gap-4 pb-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:pb-0">
          {baskets.map(({ basket, itemCount, separateCents }) => {
            const photo = basketPhotos[basket.slug]
            const saving = separateCents - basket.priceCents
            return (
              <StaggerItem key={basket.id} className="w-[80%] sm:w-[56%] md:w-[46%] lg:w-auto">
                <article className="group relative flex h-full card-rise flex-col rounded-2xl border border-line bg-surface p-2 hover:border-line-hover has-[h3_a:focus-visible]:outline-3 has-[h3_a:focus-visible]:outline-offset-2 has-[h3_a:focus-visible]:outline-signal">
                  <div className="relative">
                    {photo ? (
                      <StockPhoto
                        name={photo}
                        alt=""
                        zoom
                        sizes="(min-width: 768px) 380px, 92vw"
                        className="photo-loading aspect-[4/3] rounded-lg"
                      />
                    ) : (
                      <div className="aspect-[4/3] rounded-lg bg-surface-muted" />
                    )}
                    <p className="absolute bottom-3 left-3 rounded-full bg-crimson px-3.5 py-1.5 text-small font-semibold text-on-dark tabular-nums shadow-lift">
                      {formatUsd(basket.priceCents)}
                    </p>
                  </div>
                  <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
                    <h3 className="font-display text-h3 font-semibold text-ink">
                      <Link
                        href={`/baskets/${basket.slug}`}
                        className="after:absolute after:inset-0 focus-visible:outline-none"
                      >
                        {basket.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-small text-ink-muted tabular-nums">
                      {itemCount} items, about{' '}
                      {formatJmd(usdCentsToJmd(basket.priceCents, jmdPerUsd))}
                      {saving > 0 && (
                        <>
                          <span className="block font-semibold text-ok">
                            Save {formatUsd(saving)}
                          </span>
                        </>
                      )}
                    </p>
                    <HomeAddButton
                      kind="basket"
                      id={basket.id}
                      name={basket.name}
                      label="Add basket"
                      variant="soft"
                      className="relative z-raised mt-auto pt-4"
                    />
                  </div>
                </article>
              </StaggerItem>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}
