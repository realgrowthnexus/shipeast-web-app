import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Reveal } from '@/components/motion/reveal'
import { ShelfCard } from '@/components/shop/shelf-card'
import type { Product } from '@/lib/types'
import { HomeAddButton } from './add-button'
import { HomeRail } from './rail'

/**
 * The shelf (docs/home-v4/PLAN.md): real products with real prices, addable from the home page,
 * on one rail that scrolls. Arrows on wide screens, a swipe on phones.
 */
export function HomeShelf({
  title,
  products,
  jmdPerUsd,
  allHref,
  allLabel,
}: {
  title: string
  products: Product[]
  jmdPerUsd: number
  allHref: string
  allLabel: string
}) {
  return (
    <section aria-labelledby="home-shelf" className="mx-auto max-w-wide gutter pt-12 md:pt-16">
      <Reveal y={0} className="flex items-end justify-between gap-4">
        <div>
          <h2 id="home-shelf" className="font-display text-title font-semibold">
            {title}
          </h2>
          <p className="mt-1 text-small text-ink-muted">
            The brands they know, at today&rsquo;s prices.
          </p>
        </div>
        <Link
          href={allHref}
          className="group inline-flex min-h-control shrink-0 items-center gap-1 text-small font-semibold text-crimson underline-offset-4 hover:underline"
        >
          <span className="sm:hidden">
            See all<span className="sr-only"> {allLabel.toLowerCase()}</span>
          </span>
          <span className="hidden sm:inline">{allLabel}</span>
          <ArrowRight
            className="size-icon transition-transform duration-250 group-hover:translate-x-0.5"
            aria-hidden
          />
        </Link>
      </Reveal>
      <div className="mt-5">
        <HomeRail label={title}>
          {products.map((p, i) => (
            <div key={p.id} className="w-[44%] sm:w-[30%] md:w-[23%] lg:w-[calc((100%-5*1rem)/6)]">
              <ShelfCard
                product={p}
                jmdPerUsd={jmdPerUsd}
                sizes="(min-width: 1024px) 200px, 44vw"
                eager={i < 3}
                placeholder="icon"
                action={<HomeAddButton kind="product" id={p.id} name={p.name} variant="soft" />}
              />
            </div>
          ))}
        </HomeRail>
      </div>
    </section>
  )
}
