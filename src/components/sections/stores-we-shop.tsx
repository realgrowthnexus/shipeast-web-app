import { ArrowUpRight, MapPin } from 'lucide-react'
import Link from 'next/link'
import { Reveal } from '@/components/motion/reveal'
import { StockPhoto } from '@/components/site/stock-photo'
import { getCategories, getStoreLinks } from '@/lib/data/site'
import { formatCount } from '@/lib/format'
import type { StockPhotoKey } from '@/lib/stock-photos'
import { STORES, storePath } from '@/lib/stores'
import type { Store } from '@/lib/types'

const PHOTO: Record<Store, StockPhotoKey> = {
  pricesmart: 'companyProduceAisle',
  gibbo: 'companyGrocer',
}

/**
 * The two stores we buy from, side by side, with live product and department counts. Plain
 * about the relationship: we shop there for you like any customer, no partnership is implied.
 */
export async function StoresWeShop({
  title = 'The stores we shop at for you',
}: {
  title?: string
}) {
  const [stores, categories] = await Promise.all([getStoreLinks(), getCategories()])
  const shown = stores.filter((s) => s.count > 0)
  if (shown.length === 0) return null

  return (
    <section aria-labelledby="stores-we-shop" className="mx-auto max-w-wide gutter py-10 md:py-12">
      <Reveal y={0} className="max-w-2xl">
        <h2 id="stores-we-shop" className="font-display text-title font-semibold">
          {title}
        </h2>
        <p className="mt-1 text-small text-ink-body">
          Pick a store, fill one basket from it, and a ShipEast driver buys it there for you, like
          any other customer.
        </p>
      </Reveal>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {shown.map((s, i) => {
          const store = STORES[s.store]
          const departments = categories.filter((c) => c.store === s.store && c.count > 0).length
          return (
            <Reveal as="li" key={s.id} delay={i * 0.08}>
              <Link
                href={storePath(s.store)}
                className="group grid h-full overflow-hidden rounded-2xl border border-line bg-surface transition-colors duration-150 hover:border-line-hover sm:grid-cols-5"
              >
                <StockPhoto
                  name={PHOTO[s.store]}
                  sizes="(min-width: 768px) 20vw, 100vw"
                  className="aspect-16/9 sm:col-span-2 sm:aspect-auto sm:h-full"
                  zoom
                  alt=""
                />
                <div className="flex flex-col p-5 sm:col-span-3 sm:p-6">
                  <p className="inline-flex items-center gap-1.5 text-small text-ink-muted">
                    <MapPin className="size-icon-sm" aria-hidden />
                    {store.place}
                  </p>
                  <h3 className="mt-2 font-display text-h3 font-semibold text-ink group-hover:text-crimson">
                    {store.name}
                  </h3>
                  <p className="mt-1 text-small text-ink-body">{store.description}</p>
                  <dl className="mt-4 flex gap-6 border-t border-line pt-4">
                    <div>
                      <dt className="text-small text-ink-muted">Products</dt>
                      <dd className="font-display text-price font-semibold text-ink">
                        {formatCount(s.count)}
                      </dd>
                    </div>
                    {departments > 0 && (
                      <div>
                        <dt className="text-small text-ink-muted">Departments</dt>
                        <dd className="font-display text-price font-semibold text-ink">
                          {formatCount(departments)}
                        </dd>
                      </div>
                    )}
                  </dl>
                  <span className="mt-auto inline-flex min-h-control items-center gap-1.5 pt-3 text-small font-semibold text-crimson">
                    Shop {store.name}
                    <ArrowUpRight
                      className="size-icon-sm transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden
                    />
                  </span>
                </div>
              </Link>
            </Reveal>
          )
        })}
      </ul>
    </section>
  )
}
