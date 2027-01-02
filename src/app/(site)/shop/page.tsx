import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { HomeShelf } from '@/components/home/shelf'
import { DepartmentTiles } from '@/components/pages/shop/department-tiles'
import { StorePicker } from '@/components/pages/shop/store-picker'
import { hasProductPhoto } from '@/components/shop/product-image'
import { actionLink, arrow } from '@/components/ui/kit'
import { PageEnd, PageSection } from '@/components/ui/page-section'
import { getProducts } from '@/lib/data/catalogue'
import { getActiveZones, getCategories, getSettings } from '@/lib/data/site'
import { favouriteSlugs } from '@/lib/home-picks'
import { earliestCutoff, pickFavourites, pickShelf } from '@/lib/home'
import { pageMetadata } from '@/lib/seo'
import { STORES, storePath } from '@/lib/stores'
import type { Store } from '@/lib/types'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = pageMetadata({
  title: 'Shop Groceries Online for Family in Jamaica',
  path: '/shop',
  description:
    "Shop groceries, household, pharmacy and baby items from PriceSmart and Gibbo Trading. Pay in US dollars; we buy it in Jamaica and deliver to your family's door.",
})

/** Gibbo first: the everyday store with sixteen departments. */
const GROUPS: Store[] = ['gibbo', 'pricesmart']

/**
 * `/shop` chooses a store (docs/pages-v4/PLAN-A-shop.md §1): the crimson store picker, every
 * department of both stores as the home's tiles, and one shelf to buy from. The listing of one
 * store lives at `/shop/<store>`. Every loader is cached, so the body prerenders.
 */
export default async function ShopPage({ searchParams }: PageProps<'/shop'>) {
  const [categories, products, zones, settings] = await Promise.all([
    getCategories(),
    getProducts(),
    getActiveZones(),
    getSettings(),
  ])
  const listed = products.filter((p) => p.status !== 'hidden')
  const counts = Object.fromEntries(
    GROUPS.map((s) => [s, listed.filter((p) => p.store === s).length]),
  ) as Record<Store, number>
  const groups = GROUPS.map((store) => ({
    store,
    departments: categories.filter((c) => c.store === store && c.count > 0),
  })).filter((g) => g.departments.length > 0)
  const groceries = categories.find((c) => c.slug === 'groceries')
  const favourites = pickFavourites(
    products,
    favouriteSlugs,
    pickShelf(
      groceries ? products.filter((p) => p.categoryId === groceries.id) : products,
      hasProductPhoto,
    ),
  )

  return (
    <>
      <Suspense>
        <LegacySearch searchParams={searchParams} />
      </Suspense>
      <StorePicker counts={counts} cutoff={earliestCutoff(zones)} />

      {groups.length > 0 && (
        <PageSection id="departments" title="Shop by department" sub="Every aisle in both stores.">
          <div className="flex flex-col gap-8">
            {groups.map(({ store, departments }) => (
              <div key={store}>
                <div className="mb-3 flex items-center justify-between gap-4">
                  <h3 className="text-body font-semibold text-ink">{STORES[store].name}</h3>
                  <Link href={storePath(store)} className={actionLink}>
                    <span className="sm:hidden">
                      See all<span className="sr-only"> of {STORES[store].name}</span>
                    </span>
                    <span className="hidden sm:inline">All of {STORES[store].name}</span>
                    <ArrowRight className={arrow} aria-hidden />
                  </Link>
                </div>
                <DepartmentTiles departments={departments} />
              </div>
            ))}
          </div>
        </PageSection>
      )}

      {favourites.length >= 3 && (
        <HomeShelf
          title="Jamaican favourites"
          products={favourites}
          jmdPerUsd={settings.jmdPerUsd}
          allHref={storePath('gibbo')}
          allLabel="Shop Gibbo Trading"
        />
      )}
      <PageEnd />
    </>
  )
}

/**
 * `/shop` was once a listing with a find field; old links and bookmarks (`/shop?q=rice`) go on
 * to the search page. Reads the URL, so it sits in its own Suspense boundary.
 */
async function LegacySearch({
  searchParams,
}: {
  searchParams: PageProps<'/shop'>['searchParams']
}) {
  const raw = (await searchParams).q
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim()
  if (q) redirect(`/search?q=${encodeURIComponent(q.slice(0, 80))}`)
  return null
}
