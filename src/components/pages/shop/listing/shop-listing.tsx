import { Suspense } from 'react'
import { getAisles, getProducts } from '@/lib/data/catalogue'
import { getCategories } from '@/lib/data/site'
import { departmentShots, storeShots } from '@/lib/home-picks'
import { defaultQuery } from '@/lib/shop-filters'
import { inScope, type Scope, scopeName, scopePath, scopeStore } from '@/lib/shop-listing'
import { STORES } from '@/lib/stores'
import { PageEnd, PageSection } from '@/components/ui/page-section'
import { DepartmentTiles } from '../department-tiles'
import { BandFind } from './band-find'
import { FindInList } from './find-in-list'
import { ListingHero } from './listing-hero'
import { ListingResults } from './listing-results'
import { ListingSkeleton } from './listing-skeleton'

/**
 * A store page (`/shop/gibbo`) or a department listing (`/shop/gibbo-beverages`), pages v4
 * (docs/pages-v4/PLAN-A-shop.md §2-3): the white utility opening, on a store page its
 * departments as the home's tiles, then the listing. The opening is static (cached loaders,
 * prerendered); its find field, the filters and the grid read the URL and the basket cookie, so
 * they stream in inside Suspense.
 */
export async function ShopListing({
  scope,
  searchParams,
}: {
  scope: Exclude<Scope, { kind: 'all' }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const [categories, products, aisles] = await Promise.all([
    getCategories(),
    getProducts(),
    scope.kind === 'department' ? getAisles(scope.category.id) : Promise.resolve([]),
  ])
  const scoped = products.filter((p) => inScope(scope, p) && p.status !== 'hidden')
  const store = scopeStore(scope) ?? 'gibbo'
  const basePath = scopePath(scope)
  const findLabel = `Find in ${scopeName(scope)}`
  const listingAisles = aisles.map(({ id, slug, name }) => ({ id, slug, name }))
  const departments = categories.filter((c) => c.store === store && c.count > 0)
  const deptShot = scope.kind === 'department' ? departmentShots[scope.category.slug] : undefined
  const shots = scope.kind === 'store' ? storeShots[store].slice(0, 4) : deptShot ? [deptShot] : []

  const results = (
    <Suspense fallback={<ListingSkeleton scope={scope} />}>
      <ListingResults scope={scope} searchParams={searchParams} />
    </Suspense>
  )

  return (
    <>
      <ListingHero
        title={scope.kind === 'store' ? STORES[store].name : scope.category.name}
        description={
          scope.kind === 'store' ? STORES[store].description : scope.category.description
        }
        count={scoped.length}
        store={store}
        department={scope.kind === 'department' ? scope.category.name : null}
        shots={shots}
        findSlot={
          <Suspense
            fallback={
              <FindInList
                action={basePath}
                label={findLabel}
                query={defaultQuery}
                idPrefix="band"
              />
            }
          >
            <BandFind
              action={basePath}
              label={findLabel}
              aisles={listingAisles}
              searchParams={searchParams}
            />
          </Suspense>
        }
      />

      {scope.kind === 'store' ? (
        <>
          {departments.length > 0 && (
            <PageSection
              id="departments"
              title={`Departments at ${STORES[store].name}`}
              sub="Tap one to see its aisles."
            >
              <DepartmentTiles departments={departments} />
            </PageSection>
          )}
          <PageSection
            id="everything"
            title={`Everything at ${STORES[store].name}`}
            sub="Filter by price, or find an item by name."
            headClassName="mb-0"
          >
            {results}
          </PageSection>
        </>
      ) : (
        <div className="mx-auto w-full max-w-wide gutter">{results}</div>
      )}
      <PageEnd />
    </>
  )
}
