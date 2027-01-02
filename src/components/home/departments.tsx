import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Reveal } from '@/components/motion/reveal'
import { CategoryIcon } from '@/components/site/category-icon'
import { departmentShots } from '@/lib/home-picks'
import type { Category } from '@/lib/types'
import { HomePackShot } from './pack-shot'

/**
 * Departments (docs/home-v4/PLAN.md): twelve tiles, each a real product from that department
 * standing whole on a grey well, the name under it and a crimson edge along the bottom. On
 * hover the tile lifts, the product leans in and the name turns crimson. No item counts.
 */
export function HomeDepartments({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null
  return (
    <section
      aria-labelledby="home-departments"
      className="mx-auto max-w-wide gutter pt-12 md:pt-16"
    >
      <Reveal y={0} className="flex items-end justify-between gap-4">
        <h2 id="home-departments" className="font-display text-title font-semibold">
          Shop by department
        </h2>
        <Link
          href="/shop"
          className="group inline-flex min-h-control shrink-0 items-center gap-1 text-small font-semibold text-crimson underline-offset-4 hover:underline"
        >
          <span className="sm:hidden">
            See all<span className="sr-only"> departments</span>
          </span>
          <span className="hidden sm:inline">All departments</span>
          <ArrowRight
            className="size-icon transition-transform duration-250 group-hover:translate-x-0.5"
            aria-hidden
          />
        </Link>
      </Reveal>
      <ul className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-4">
        {categories.map((c) => {
          const shot = departmentShots[c.slug]
          return (
            <li key={c.id}>
              <Link
                href={`/shop/${c.slug}`}
                className="group relative flex h-full card-rise flex-col overflow-hidden rounded-xl border border-line bg-surface hover:border-line-hover"
              >
                <span className="relative m-1.5 grid aspect-square place-items-center overflow-hidden rounded-lg bg-surface-muted sm:m-2">
                  {shot ? (
                    <HomePackShot
                      shot={shot}
                      sizes="(min-width: 1024px) 180px, (min-width: 768px) 22vw, 30vw"
                      className="absolute inset-[9%]"
                      imgClassName="mix-blend-multiply transition-transform duration-500 ease-hover group-hover:scale-110 motion-reduce:transition-none"
                    />
                  ) : (
                    <span className="text-crimson [&_svg]:size-8">
                      <CategoryIcon slug={c.slug} />
                    </span>
                  )}
                </span>
                <span className="line-clamp-2 min-h-[2lh] px-2.5 pt-1 pb-3 text-xs leading-snug font-semibold text-ink transition-colors duration-150 group-hover:text-crimson sm:px-3 sm:text-small">
                  {c.name}
                </span>
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-crimson" />
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
