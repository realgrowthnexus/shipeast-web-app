import { cn } from '@/lib/cn'
import { formatCount } from '@/lib/format'
import { type ListingAisle, type ShopQuery, shopHref } from '@/lib/shop-filters'
import { AisleRowScroller } from './aisle-row-scroller'
import { ListingLink } from './listing-nav'

const chip =
  'inline-flex h-control shrink-0 items-center gap-1.5 rounded-full border px-4 text-small font-semibold whitespace-nowrap transition-colors duration-200'
const idle = 'border-line bg-surface text-ink hover:border-crimson hover:text-crimson'
const current = 'border-crimson bg-crimson text-on-dark'

/**
 * Phones and tablets, department pages: the aisles as one row of chips, one tap each, with
 * counts that respect the price, stock and find filters. Links behave exactly like the
 * sidebar's (pending state, focus to the count). Hidden at 1024+, where the sidebar shows them.
 */
export function AisleRow({
  basePath,
  query,
  aisles,
  counts,
  departmentName,
  total,
}: {
  basePath: string
  query: ShopQuery
  aisles: ListingAisle[]
  counts: Record<string, number>
  departmentName: string
  /** Items matching everything but the aisle filter. */
  total: number
}) {
  const items = [
    {
      key: 'all',
      name: `All ${departmentName}`,
      count: total,
      href: shopHref(basePath, query, { aisles: [], page: 1 }),
      isCurrent: query.aisles.length === 0,
    },
    ...aisles.map((a) => ({
      key: a.slug,
      name: a.name,
      count: counts[a.slug] ?? 0,
      href: shopHref(basePath, query, { aisles: [a.slug], page: 1 }),
      isCurrent: query.aisles.length === 1 && query.aisles[0] === a.slug,
    })),
  ]
  return (
    <nav aria-label={`Aisles in ${departmentName}`} className="pt-6 lg:hidden">
      <ul className="relative bleed-gutter -my-1.5 rail scroll-px-4 gap-2 py-1.5">
        {items.map((it) => (
          <li key={it.key}>
            {it.count === 0 && !it.isCurrent ? (
              <span
                aria-disabled="true"
                className={cn(chip, 'border-dashed border-line bg-surface text-ink-muted')}
              >
                {it.name}
                <span className="text-xs tabular-nums">0</span>
              </span>
            ) : (
              <ListingLink
                href={it.href}
                aria-current={it.isCurrent ? 'true' : undefined}
                className={cn(chip, it.isCurrent ? current : idle)}
              >
                {it.name}
                <span
                  className={cn(
                    'text-xs tabular-nums',
                    it.isCurrent ? 'text-on-crimson-muted' : 'text-ink-muted',
                  )}
                >
                  <span className="sr-only">, </span>
                  {formatCount(it.count)}
                </span>
              </ListingLink>
            )}
          </li>
        ))}
        <li aria-hidden className="w-px">
          <AisleRowScroller />
        </li>
      </ul>
    </nav>
  )
}
