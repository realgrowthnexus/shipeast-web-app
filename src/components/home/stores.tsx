import { ArrowRight, MapPin } from 'lucide-react'
import Link from 'next/link'
import { Reveal } from '@/components/motion/reveal'
import { getStoreLinks } from '@/lib/data/site'
import { formatCount } from '@/lib/format'
import { storeShots } from '@/lib/home-picks'
import { STORES, storePath } from '@/lib/stores'
import type { Store } from '@/lib/types'
import { HomePackShot } from './pack-shot'

/** What each store is good for, in a few words. */
const STRENGTH: Record<Store, string> = {
  gibbo: 'Everyday groceries, drinks and household goods',
  pricesmart: 'Big packs and family sizes',
}

/** A count big enough to be worth saying; a small one reads as an empty shop. */
const SAY_COUNT_FROM = 500

/**
 * The stores (docs/home-v4/PLAN.md): a full-width white band, so the two panels sit on
 * something, with each store shown by what is on its shelves. One basket comes from one store.
 * Plain about the relationship: we shop there like any customer, no partnership is implied.
 */
export async function HomeStores() {
  const stores = (await getStoreLinks()).filter((s) => s.count > 0)
  if (stores.length === 0) return null
  return (
    <section
      aria-labelledby="home-stores"
      className="mt-12 border-y border-line bg-surface md:mt-16"
    >
      <div className="mx-auto max-w-wide gutter py-12 md:py-16">
        <Reveal y={0} className="max-w-2xl">
          <h2 id="home-stores" className="font-display text-title font-semibold">
            Pick a store
          </h2>
          <p className="mt-1 text-small text-ink-muted">
            One store per basket. Our driver shops there for you, like any customer.
          </p>
        </Reveal>
        <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:gap-5">
          {stores.map((s, i) => {
            const store = STORES[s.store]
            const shots = storeShots[s.store].slice(0, 4)
            return (
              <Reveal as="li" key={s.id} delay={i * 0.08}>
                <Link
                  href={storePath(s.store)}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-page p-5 transition-[border-color,box-shadow] duration-250 hover:border-line-hover hover:shadow-lift sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-display text-h3 font-semibold text-ink transition-colors duration-150 group-hover:text-crimson">
                        {store.name}
                      </h3>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-small text-ink-muted">
                        <MapPin className="size-icon-sm shrink-0" aria-hidden />
                        {store.place.replace(`${store.name}, `, '')}
                      </p>
                    </div>
                    {s.count >= SAY_COUNT_FROM && (
                      <p className="shrink-0 rounded-full bg-surface px-3 py-1 text-xs font-semibold text-ink tabular-nums">
                        {formatCount(s.count)} products
                      </p>
                    )}
                  </div>

                  {shots.length > 0 && (
                    <div aria-hidden className="mt-6 grid grid-cols-4 gap-2 sm:gap-3">
                      {shots.map((shot, n) => (
                        <span
                          key={shot.slug}
                          className="relative aspect-square overflow-hidden rounded-xl bg-surface transition-transform duration-500 ease-hover group-hover:-translate-y-1 motion-reduce:transition-none"
                          style={{ transitionDelay: `${n * 40}ms` }}
                        >
                          <HomePackShot
                            shot={shot}
                            sizes="(min-width: 768px) 130px, 22vw"
                            className="absolute inset-[7%]"
                            imgClassName="mix-blend-multiply"
                          />
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-small text-ink-body">{STRENGTH[s.store]}</p>
                    <span className="inline-flex min-h-control items-center gap-2 rounded-md border border-crimson bg-surface px-4 text-small font-semibold text-crimson transition-colors duration-250 group-hover:bg-crimson group-hover:text-on-dark">
                      Shop {store.name}
                      <ArrowRight className="size-icon" aria-hidden />
                    </span>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
