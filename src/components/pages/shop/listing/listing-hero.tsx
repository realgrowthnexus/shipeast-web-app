import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { HomePackShot } from '@/components/home/pack-shot'
import { chip } from '@/components/ui/kit'
import { HeroFrame } from '@/components/ui/page-section'
import { cn } from '@/lib/cn'
import { formatCount } from '@/lib/format'
import type { PackShot } from '@/lib/home-picks'
import { STORE_ORDER, STORES, storePath } from '@/lib/stores'
import type { Store } from '@/lib/types'

/**
 * The opening of a store page and a department listing (docs/pages-v4/PLAN-A-shop.md §2-3): a
 * white utility frame. The trail, the title with its live count, one line, the store switch and
 * the find field on the left; on wide screens real products from the shelf on grey wells on
 * the right, settling in one after another. Static: the find field streams in its own slot.
 */
export function ListingHero({
  title,
  description,
  count,
  store,
  department,
  shots,
  findSlot,
}: {
  title: string
  description: string
  count: number
  store: Store
  /** The department's name on a department page, for the trail; null on a store page. */
  department: string | null
  /** Up to four pack shots; one shows large. */
  shots: PackShot[]
  findSlot: ReactNode
}) {
  const info = STORES[store]
  const crumbs = [
    { href: '/shop', name: 'Shop' },
    ...(department ? [{ href: storePath(store), name: info.name }] : []),
  ]
  const one = shots.length === 1
  return (
    <HeroFrame
      id="listing-title"
      tone="surface"
      className="grid gap-6 p-5 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-10 lg:py-8"
    >
      <div className="animate-rise motion-reduce:animate-none lg:col-span-7">
        <nav aria-label="Breadcrumb" className="text-small text-ink-muted">
          <ol className="flex flex-wrap items-center gap-1">
            {crumbs.map((c) => (
              <li key={c.href} className="flex items-center gap-1">
                <Link
                  href={c.href}
                  className="inline-flex min-h-6 items-center underline-offset-2 hover:text-crimson hover:underline"
                >
                  {c.name}
                </Link>
                <ChevronRight className="size-icon-sm" aria-hidden />
              </li>
            ))}
            <li aria-current="page" className="font-medium text-ink">
              {department ?? info.name}
            </li>
          </ol>
        </nav>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1
            id="listing-title"
            className="font-display text-h1 font-semibold text-balance text-ink"
          >
            {title}
          </h1>
          <p className={cn(chip, 'tabular-nums')}>
            {formatCount(count)} {count === 1 ? 'product' : 'products'}
          </p>
        </div>
        <p className="mt-2 max-w-[60ch] text-body text-ink-body">{description}</p>

        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end lg:flex-col lg:items-start xl:flex-row xl:items-end">
          <div className="min-w-0 md:flex-1 lg:w-full lg:max-w-lg">{findSlot}</div>
          <nav
            aria-label="Stores"
            className="md:border-l md:border-line md:pl-4 lg:border-0 lg:pl-0 xl:border-l xl:pl-4"
          >
            <ul className="flex gap-2">
              {STORE_ORDER.map((s) => {
                const on = s === store
                return (
                  <li key={s}>
                    <Link
                      href={storePath(s)}
                      aria-current={on && !department ? 'page' : undefined}
                      className={cn(
                        'inline-flex h-12 items-center rounded-full border px-4 text-small font-semibold whitespace-nowrap transition-colors duration-200',
                        on
                          ? 'border-crimson bg-crimson text-on-dark'
                          : 'border-line bg-surface text-ink hover:border-crimson hover:text-crimson',
                      )}
                    >
                      {STORES[s].name}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>
      </div>

      {shots.length > 0 && (
        <ul
          aria-hidden
          className={cn(
            'hidden gap-3 lg:col-span-5 lg:grid',
            one ? 'lg:grid-cols-1 lg:justify-items-end' : 'lg:grid-cols-2',
          )}
        >
          {shots.map((shot, i) => (
            <li
              key={shot.slug}
              className={cn(
                'relative aspect-square animate-settle overflow-hidden rounded-xl bg-surface-muted motion-reduce:animate-none',
                one ? 'w-full max-w-[16rem]' : 'aspect-[3/2]',
              )}
              style={{ animationDelay: `${140 + i * 60}ms` }}
            >
              <HomePackShot
                shot={shot}
                preload={i < 2}
                sizes={one ? '256px' : '120px'}
                className={cn('absolute', one ? 'inset-[9%]' : 'inset-[10%]')}
                imgClassName="mix-blend-multiply"
              />
            </li>
          ))}
        </ul>
      )}
    </HeroFrame>
  )
}
