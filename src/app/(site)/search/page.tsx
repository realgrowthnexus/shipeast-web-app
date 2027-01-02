import { Search, SearchX } from 'lucide-react'
import type { Metadata } from 'next'
import Form from 'next/form'
import Link from 'next/link'
import { Suspense } from 'react'
import { DepartmentTiles } from '@/components/pages/shop/department-tiles'
import { ListingNavProvider, ResultsRegion } from '@/components/pages/shop/listing/listing-nav'
import { LoadMore } from '@/components/pages/shop/listing/load-more'
import { TileBasketControl } from '@/components/pages/shop/listing/tile-basket-control'
import { requestLink } from '@/components/pages/shop/shop-promises'
import { ShelfCard } from '@/components/shop/shelf-card'
import { StockPhoto } from '@/components/site/stock-photo'
import { Skeleton } from '@/components/ui/card'
import { btn, card, field, iconDisc } from '@/components/ui/kit'
import { PageEnd, PageSection } from '@/components/ui/page-section'
import { readBasket } from '@/lib/basket/cookie'
import { productQuantity } from '@/lib/basket/state'
import { cn } from '@/lib/cn'
import { searchCatalogue } from '@/lib/data/catalogue'
import { getCategories, getSettings } from '@/lib/data/site'
import { formatCount, formatJmd, formatUsd, usdCentsToJmd } from '@/lib/format'
import { PAGE_SIZE } from '@/lib/shop-filters'
import { basketPhotos } from '@/lib/stock-photos'
import type { Basket, Product } from '@/lib/types'
import { unitPriceLabel } from '@/lib/unit-price'

export const metadata: Metadata = {
  title: 'Search',
  robots: { index: false },
}

/** Columns of the grid, for `sizes`: 2 → 3 → 4 → 5. */
const cardSizes =
  '(min-width: 1280px) 236px, (min-width: 1024px) 22vw, (min-width: 768px) 31vw, 46vw'

/** The most batches a link can ask for, so a hand-typed `?page=999` stays cheap. */
const MAX_PAGE = 40

/**
 * Search, pages v4 (docs/pages-v4/PLAN-A-shop.md §5): a utility page. A plain title row with a
 * big search field, the count, baskets that match, then the listing's grid of shelf cards with
 * Load more. With no query, or nothing found, a short note and every department as tiles.
 */
export default function SearchPage({ searchParams }: PageProps<'/search'>) {
  return (
    <>
      <div className="mx-auto w-full max-w-wide gutter pt-6 md:pt-8">
        <h1 className="animate-rise font-display text-h1 font-semibold text-ink motion-reduce:animate-none">
          Search the shop
        </h1>
      </div>
      <Suspense fallback={<SearchSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
      <PageEnd />
    </>
  )
}

function readParam(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : (value ?? '')).trim()
}

async function Results({ searchParams }: { searchParams: PageProps<'/search'>['searchParams'] }) {
  const params = await searchParams
  const q = readParam(params.q).slice(0, 80)
  const page = Math.min(MAX_PAGE, Math.max(1, Number.parseInt(readParam(params.page), 10) || 1))
  const [settings, hits, categories, basket] = await Promise.all([
    getSettings(),
    searchCatalogue(q),
    getCategories(),
    readBasket(),
  ])
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const inName = (p: Product) => words.every((w) => p.name.toLowerCase().includes(w))
  // Names that match come first, then in-stock before out of stock; otherwise catalogue order.
  const products = hits
    .flatMap((h) => (h.kind === 'product' ? [h.product] : []))
    .map((p, i) => ({ p, i }))
    .sort(
      (a, b) =>
        Number(!inName(a.p)) - Number(!inName(b.p)) ||
        Number(a.p.status !== 'visible') - Number(b.p.status !== 'visible') ||
        a.i - b.i,
    )
    .map(({ p }) => p)
  const baskets = hits.flatMap((h) => (h.kind === 'basket' ? [h.basket] : []))
  const shown = products.slice(0, page * PAGE_SIZE)
  const firstNewIndex = page > 1 ? (page - 1) * PAGE_SIZE : -1
  const ask = requestLink(settings.features.item_requests)
  const total = products.length + baskets.length
  const departments = [
    ...categories.filter((c) => c.store === 'gibbo' && c.count > 0),
    ...categories.filter((c) => c.store === 'pricesmart' && c.count > 0),
  ]

  return (
    <ListingNavProvider>
      <div className="mx-auto w-full max-w-wide gutter">
        <Form action="/search" role="search" className="mt-5 flex max-w-2xl gap-2">
          <label htmlFor="search-q" className="sr-only">
            Search products
          </label>
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 size-icon -translate-y-1/2 text-ink-muted"
              aria-hidden
            />
            <input
              key={q}
              id="search-q"
              name="q"
              type="search"
              enterKeyHint="search"
              maxLength={80}
              defaultValue={q}
              autoFocus={!q}
              placeholder="Rice, diapers, pain relief…"
              className={cn(field, 'pl-11')}
            />
          </div>
          <button type="submit" className={cn(btn.primary, btn.lg)}>
            Search
          </button>
        </Form>
        {q && total > 0 && (
          <p
            className="mt-4 text-small font-semibold text-ink tabular-nums"
            aria-live="polite"
            data-results-count
          >
            {formatCount(total)} {total === 1 ? 'result' : 'results'}
            <span className="font-medium text-ink-body"> for “{q}”</span>
          </p>
        )}
      </div>

      {q && baskets.length > 0 && (
        <PageSection id="basket-results" title="Ready-made baskets" className="md:pt-10">
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {baskets.map((b) => (
              <li key={b.id}>
                <BasketHit basket={b} jmdPerUsd={settings.jmdPerUsd} />
              </li>
            ))}
          </ul>
        </PageSection>
      )}

      {q && products.length > 0 && (
        <section
          aria-labelledby="results-heading"
          className="mx-auto w-full max-w-wide gutter pt-8 md:pt-10"
        >
          <h2 id="results-heading" className="sr-only">
            Products
          </h2>
          <ResultsRegion total={products.length}>
            <ul
              role="list"
              className="grid grid-cols-2 gap-3 transition-opacity duration-150 group-data-[pending]/results:opacity-60 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
            >
              {shown.map((p, i) => {
                const rise = i < PAGE_SIZE ? i : firstNewIndex >= 0 ? i - firstNewIndex : -1
                return (
                  <li
                    key={p.id}
                    className={cn('flex', rise >= 0 && 'animate-rise motion-reduce:animate-none')}
                    style={
                      rise >= 0 ? { animationDelay: `${Math.min(rise, 7) * 40}ms` } : undefined
                    }
                  >
                    <ShelfCard
                      product={p}
                      jmdPerUsd={settings.jmdPerUsd}
                      unitPrice={unitPriceLabel(p.size, p.priceCents)}
                      sizes={cardSizes}
                      eager={i < 4}
                      firstNew={i === firstNewIndex}
                      action={
                        <TileBasketControl
                          productId={p.id}
                          name={p.name}
                          quantity={productQuantity(basket, p.id)}
                          inStock={p.status === 'visible'}
                        />
                      }
                    />
                  </li>
                )
              })}
            </ul>
            {shown.length < products.length && (
              <LoadMore
                shown={shown.length}
                total={products.length}
                href={`/search?q=${encodeURIComponent(q)}&page=${page + 1}`}
              />
            )}
          </ResultsRegion>
          <p className="mt-6 text-small text-ink-muted">
            Not what you need?{' '}
            <Link
              href={ask.href}
              className="font-semibold text-crimson underline underline-offset-2"
            >
              {ask.label}
            </Link>
            . Delivery times are estimates.
          </p>
        </section>
      )}

      {(!q || total === 0) && (
        <>
          <div className="mx-auto w-full max-w-wide gutter pt-8 md:pt-10">
            <div className={cn(card, 'flex max-w-2xl items-start gap-4 p-5 sm:p-7')}>
              <span className={iconDisc}>
                {q ? <SearchX aria-hidden /> : <Search aria-hidden />}
              </span>
              <div>
                <h2 className="font-display text-h3 font-semibold text-ink">
                  {q ? `Nothing found for “${q}”` : 'What are they running low on?'}
                </h2>
                <p className="mt-1 text-small text-ink-body">
                  {q
                    ? 'Check the spelling or try a shorter word, like “rice” instead of “brown rice 5 lb”.'
                    : 'Search by name, like “rice”, “diapers” or “pain relief”, or pick a department below.'}
                </p>
                {q && (
                  <Link href={ask.href} className={cn(btn.outline, 'mt-4')}>
                    {ask.label}
                  </Link>
                )}
              </div>
            </div>
          </div>
          <PageSection
            id="departments"
            title="Shop by department"
            sub="Every aisle in both stores."
          >
            <DepartmentTiles departments={departments} />
          </PageSection>
        </>
      )}
    </ListingNavProvider>
  )
}

/** A ready-made basket that matches: the photo, the price tag, the name, one link. */
function BasketHit({ basket, jmdPerUsd }: { basket: Basket; jmdPerUsd: number }) {
  const photo = basketPhotos[basket.slug]
  return (
    <Link
      href={`/baskets/${basket.slug}`}
      className="group flex h-full card-rise items-center gap-4 rounded-xl border border-line bg-surface p-2 pr-4 hover:border-line-hover"
    >
      <span className="relative w-28 shrink-0 overflow-hidden rounded-lg">
        {photo ? (
          <StockPhoto
            name={photo}
            alt=""
            zoom
            sizes="112px"
            className="photo-loading aspect-[4/3] rounded-lg"
          />
        ) : (
          <span className="block aspect-[4/3] rounded-lg bg-surface-muted" />
        )}
      </span>
      <span className="min-w-0">
        <span className="block text-body font-semibold text-ink transition-colors duration-200 group-hover:text-crimson">
          {basket.name}
        </span>
        <span className="mt-1 block text-small text-ink-muted tabular-nums">
          <span className="font-semibold text-ink">{formatUsd(basket.priceCents)}</span> about{' '}
          {formatJmd(usdCentsToJmd(basket.priceCents, jmdPerUsd))}
        </span>
      </span>
    </Link>
  )
}

function SearchSkeleton() {
  return (
    <div aria-hidden className="mx-auto w-full max-w-wide gutter">
      <Skeleton className="mt-5 h-12 max-w-2xl rounded-md" />
      <Skeleton className="mt-4 h-5 w-48 rounded-md" />
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }, (_, i) => (
          <Skeleton key={i} className="aspect-[3/5] rounded-lg" />
        ))}
      </div>
    </div>
  )
}
