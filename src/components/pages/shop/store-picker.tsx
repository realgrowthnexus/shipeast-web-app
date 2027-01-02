import { ArrowRight, MapPin } from 'lucide-react'
import Link from 'next/link'
import { HomePackShot } from '@/components/home/pack-shot'
import { HeroFrame } from '@/components/ui/page-section'
import { arrow, heroChip } from '@/components/ui/kit'
import { cn } from '@/lib/cn'
import { formatClockTime, formatCount } from '@/lib/format'
import { storeShots } from '@/lib/home-picks'
import { STORE_ORDER, STORES, storePath } from '@/lib/stores'
import type { Store } from '@/lib/types'

/** What each store is good for, in a few words. */
const STRENGTH: Record<Store, string> = {
  gibbo: 'Everyday groceries, drinks and household goods',
  pricesmart: 'Big packs and family sizes',
}

/** The card is the link, so its button fills when the card is hovered (as on the home). */
const fauxButton =
  'mt-4 inline-flex min-h-control w-full items-center justify-center gap-2 rounded-md border border-crimson bg-surface px-5 text-small font-semibold text-crimson transition-colors duration-200 group-hover:bg-crimson group-hover:text-on-dark'

/** A count big enough to be worth saying; a small one reads as an empty shop. */
const SAY_COUNT_FROM = 500

/** Gibbo first: the everyday store with the full shelves. */
const ORDER: Store[] = ['gibbo', ...STORE_ORDER.filter((s) => s !== 'gibbo')]

/**
 * `/shop`'s opening (docs/pages-v4/PLAN-A-shop.md §1): a crimson split whose one job is picking
 * the store. The question on the left; the two stores on the right as white cards, each shown
 * by what is on its shelves, with a live count. The cards settle in one after the other.
 */
export function StorePicker({
  counts,
  cutoff,
}: {
  counts: Record<Store, number>
  cutoff: string | null
}) {
  const stores = ORDER.filter((s) => counts[s] > 0)
  return (
    <HeroFrame
      id="shop-h1"
      className="grid gap-6 p-5 sm:p-8 lg:min-h-[22rem] lg:gap-8 lg:p-10 xl:grid-cols-12"
    >
      <div className="flex animate-rise flex-col justify-center motion-reduce:animate-none xl:col-span-4">
        <p className={cn(heroChip, 'mb-5')}>One store per basket</p>
        <h1 id="shop-h1" className="max-w-[14ch] font-display text-h1 font-semibold text-balance">
          Where should we shop for them?
        </h1>
        <p className="mt-4 max-w-md text-body text-on-crimson-muted">
          Pick a store. Our driver buys everything there
          {cutoff
            ? `, with same-day delivery when you order by ${formatClockTime(cutoff).replace(' ', '\u00a0')}.`
            : ' and delivers it to the door.'}
        </p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:col-span-8 xl:self-center">
        {stores.map((s, i) => {
          const store = STORES[s]
          const shots = storeShots[s].slice(0, 4)
          return (
            <li
              key={s}
              className="animate-settle motion-reduce:animate-none"
              style={{ animationDelay: `${140 + i * 60}ms` }}
            >
              <Link
                href={storePath(s)}
                className="group flex h-full flex-col rounded-xl bg-surface p-4 text-ink shadow-lift transition-transform duration-400 ease-hover hover:-translate-y-1 motion-reduce:transition-none sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-display text-h3 font-semibold transition-colors duration-200 group-hover:text-crimson">
                      {store.name}
                    </h2>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-small text-ink-muted">
                      <MapPin className="size-icon-sm shrink-0" aria-hidden />
                      {store.place.replace(`${store.name}, `, '')}
                    </p>
                  </div>
                  {counts[s] >= SAY_COUNT_FROM && (
                    <p className="shrink-0 rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold tabular-nums">
                      {formatCount(counts[s])} products
                    </p>
                  )}
                </div>
                {shots.length > 0 && (
                  <div aria-hidden className="mt-4 grid grid-cols-4 gap-2">
                    {shots.map((shot, n) => (
                      <span
                        key={shot.slug}
                        className="relative aspect-square overflow-hidden rounded-lg bg-surface-muted transition-transform duration-500 ease-hover group-hover:-translate-y-1 motion-reduce:transition-none"
                        style={{ transitionDelay: `${n * 40}ms` }}
                      >
                        <HomePackShot
                          shot={shot}
                          preload={n < 2}
                          sizes="(min-width: 1024px) 110px, (min-width: 640px) 18vw, 20vw"
                          className="absolute inset-[9%]"
                          imgClassName="mix-blend-multiply"
                        />
                      </span>
                    ))}
                  </div>
                )}
                <p className="mt-4 text-small text-ink-body">{STRENGTH[s]}</p>
                <span className={fauxButton}>
                  Shop {store.name}
                  <ArrowRight className={arrow} aria-hidden />
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </HeroFrame>
  )
}
