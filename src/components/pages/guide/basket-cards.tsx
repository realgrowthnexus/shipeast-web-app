import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { HomeAddButton } from '@/components/home/add-button'
import { Stagger, StaggerItem } from '@/components/motion/reveal'
import { StockPhoto } from '@/components/site/stock-photo'
import { actionLink, arrow } from '@/components/ui/kit'
import { PageSection } from '@/components/ui/page-section'
import type { BasketSummary } from '@/lib/data/site'
import { formatJmd, formatUsd, usdCentsToJmd } from '@/lib/format'
import { basketPhotos } from '@/lib/stock-photos'

/**
 * Ready-made baskets in the home page's look (PLAN-B §5 row 3, §6 row 3): the photo with its
 * crimson price tag, the name, the count and the saving, and one soft add button. A swipe rail
 * on phones and tablets, three across from 1024px.
 */
export function BasketCards({
  id,
  title,
  sub,
  baskets,
  jmdPerUsd,
}: {
  id: string
  title: string
  sub: string
  baskets: BasketSummary[]
  jmdPerUsd: number
}) {
  return (
    <PageSection
      id={id}
      title={title}
      sub={sub}
      action={
        <Link href="/baskets" className={actionLink}>
          <span className="sm:hidden">
            See all<span className="sr-only"> baskets</span>
          </span>
          <span className="hidden sm:inline">All baskets</span>
          <ArrowRight className={arrow} aria-hidden />
        </Link>
      }
    >
      <Stagger className="bleed-gutter rail scroll-px-[clamp(1rem,0.422rem+2.465vw,2rem)] gap-4 pb-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:pb-0">
        {baskets.slice(0, 3).map(({ basket, itemCount, separateCents }) => {
          const photo = basketPhotos[basket.slug]
          const saving = separateCents - basket.priceCents
          return (
            <StaggerItem key={basket.id} className="w-[80%] sm:w-[56%] md:w-[46%] lg:w-auto">
              <article className="group relative flex h-full card-rise flex-col rounded-xl border border-line bg-surface p-2 hover:border-line-hover has-[h3_a:focus-visible]:outline-3 has-[h3_a:focus-visible]:outline-offset-2 has-[h3_a:focus-visible]:outline-signal">
                <div className="relative">
                  {photo ? (
                    <StockPhoto
                      name={photo}
                      alt=""
                      zoom
                      sizes="(min-width: 1024px) 380px, 80vw"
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
                  <h3 className="text-body font-semibold text-ink group-hover:text-crimson">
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
                      <span className="block font-semibold text-ok">Save {formatUsd(saving)}</span>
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
    </PageSection>
  )
}
