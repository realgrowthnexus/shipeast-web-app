import { ChevronRight, DollarSign, Receipt } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { categoryIcon } from '@/components/site/category-icon'
import { CutoffNote } from '@/components/site/cutoff-note'
import { cn } from '@/lib/cn'
import { formatJmd, formatCount } from '@/lib/format'
import { STORES, storePath } from '@/lib/stores'
import type { Store } from '@/lib/types'
import { DepartmentTile } from './department-tile'

/**
 * The listing's hero (docs/shop-v2/PLAN.md §2.A): a compact full-bleed crimson band with the
 * title, the real item count, what a sender needs before buying (cut-off, receipt photo, J$ is
 * a guide), the find field at 1024+, and five photo tiles that switch department. Static:
 * cached loaders only; the find field streams in its own Suspense boundary.
 */
export function ShopBand({
  title,
  description,
  count,
  store,
  stores,
  current,
  departments,
  cutoff,
  jmdPerUsd,
  findSlot,
}: {
  title: string
  description: string
  count: number
  /** The store the page is limited to; null on `/shop` (both stores). */
  store: Store | null
  /** Both stores with their item counts, in order. */
  stores: { slug: Store; name: string; count: number }[]
  /** The current department's slug; null on `/shop` and a store page. */
  current: string | null
  /** The current store's departments; [] on `/shop`. */
  departments: { slug: string; name: string; count: number }[]
  cutoff: string | null
  jmdPerUsd: number
  findSlot: ReactNode
}) {
  const currentName = departments.find((d) => d.slug === current)?.name
  const storeInfo = store ? STORES[store] : null
  const total = stores.reduce((n, s) => n + s.count, 0)
  // On `/shop` the tiles pick a store; on a store page they pick one of its departments.
  const tiles = storeInfo
    ? [
        {
          slug: null,
          name: `All of ${storeInfo.short}`,
          count: stores.find((s) => s.slug === store)?.count ?? 0,
          href: storePath(storeInfo.slug),
          current: current === null,
          icon: categoryIcon(storeInfo.slug),
        },
        ...departments.map((d) => ({
          ...d,
          href: `/shop/${d.slug}`,
          current: d.slug === current,
          icon: categoryIcon(d.slug),
        })),
      ]
    : [
        {
          slug: null,
          name: 'Both stores',
          count: total,
          href: '/shop',
          current: true,
          icon: undefined,
        },
        ...stores.map((s) => ({
          slug: null,
          name: s.name,
          count: s.count,
          href: storePath(s.slug),
          current: false,
          icon: categoryIcon(s.slug),
        })),
      ]
  const crumbs = [
    ...(storeInfo ? [{ href: '/shop', name: 'Shop' }] : []),
    ...(storeInfo && currentName
      ? [{ href: storePath(storeInfo.slug), name: storeInfo.name }]
      : []),
  ]
  const crumbLink =
    'inline-flex min-h-6 items-center underline-offset-2 hover:text-on-dark hover:underline'
  // Up to five tiles sit in a grid on wide screens; more scroll in a rail at every width.
  const grid = tiles.length <= 5
  return (
    <section aria-labelledby="listing-title" className="bg-crimson text-on-dark on-dark-focus">
      <div className="mx-auto max-w-wide gutter pt-5 pb-5 md:pt-7 md:pb-6">
        <div className="lg:grid lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            {crumbs.length > 0 && (
              <nav aria-label="Breadcrumb" className="mb-2 text-xs md:text-small">
                <ol className="flex flex-wrap items-center gap-1 text-on-crimson-muted">
                  {crumbs.map((c) => (
                    <li key={c.href} className="flex items-center gap-1">
                      <Link href={c.href} className={crumbLink}>
                        {c.name}
                      </Link>
                      <ChevronRight className="size-icon-sm" aria-hidden />
                    </li>
                  ))}
                  <li aria-current="page" className="font-medium text-on-dark">
                    {currentName ?? storeInfo?.name}
                  </li>
                </ol>
              </nav>
            )}
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 id="listing-title" className="font-display text-h2 font-semibold text-balance">
                {title}
              </h1>
              <p className="text-small font-medium text-blush tabular-nums">
                {formatCount(count)} {count === 1 ? 'item' : 'items'}
              </p>
            </div>
            <p className="mt-1.5 hidden max-w-[60ch] text-small text-on-crimson-muted md:block">
              {description}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5">
              {cutoff && <CutoffNote cutoff={cutoff} tone="onDark" />}
              <p className="hidden items-start gap-2 text-small text-on-dark md:flex">
                <Receipt className="mt-0.5 size-icon shrink-0 text-blush" aria-hidden />A photo of
                the till receipt with every order
              </p>
              <p className="hidden items-start gap-2 text-small text-on-dark lg:flex">
                <DollarSign className="mt-0.5 size-icon shrink-0 text-blush" aria-hidden />
                J$ is a guide at {formatJmd(jmdPerUsd)} to USD$1
              </p>
            </div>
          </div>
          <div className="hidden lg:col-span-5 lg:block">{findSlot}</div>
        </div>

        {storeInfo && (
          <nav aria-label="Stores" className="mt-5 md:mt-6">
            <ul className="flex gap-2">
              {[
                { href: '/shop', name: 'Both stores', on: false },
                ...stores.map((s) => ({
                  href: storePath(s.slug),
                  name: STORES[s.slug].short,
                  on: s.slug === store,
                })),
              ].map((s) => (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    aria-current={s.on && !currentName ? 'page' : undefined}
                    className={cn(
                      'inline-flex min-h-control items-center rounded-full px-4 text-small font-semibold whitespace-nowrap transition-colors duration-150',
                      s.on
                        ? 'bg-surface text-crimson-deep'
                        : 'bg-crimson-deep text-on-dark hover:bg-oxblood',
                    )}
                  >
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <nav
          aria-label={storeInfo ? `Departments at ${storeInfo.name}` : 'Stores in the shop'}
          className={storeInfo ? 'mt-3' : 'mt-5 md:mt-6'}
        >
          <ul
            className={cn(
              'bleed-gutter -my-1.5 rail scroll-px-4 gap-3 py-1.5',
              grid && 'lg:m-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:p-0',
            )}
          >
            {tiles.map((t, i) => (
              <DepartmentTile
                key={t.href}
                href={t.href}
                name={t.name}
                count={t.count}
                slug={t.slug}
                icon={t.icon}
                current={t.current}
                index={i}
              />
            ))}
          </ul>
        </nav>
      </div>
    </section>
  )
}
