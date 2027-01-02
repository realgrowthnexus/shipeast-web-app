import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { JamaicaFlag } from '@/components/site/jamaica'
import { heroShots } from '@/lib/home-picks'
import { HomePackShot } from './pack-shot'

/** How far each column of tiles sits down, so the window reads as shelves, not a grid. */
const drop = ['lg:translate-y-0', 'lg:translate-y-10', 'lg:translate-y-3', 'lg:translate-y-14']

/**
 * The hero (docs/home-v4/PLAN.md): one crimson stage. On the left the promise in a few words and
 * two ways in; on the right a shop window of real products we sell, the tiles settling in one
 * after another (the page's one load moment). Phones show the food first.
 */
export function HomeHero({ parishList }: { parishList: string }) {
  const shots = heroShots.slice(0, 8)
  return (
    <section aria-labelledby="home-h1" className="mx-auto max-w-wide gutter pt-4 md:pt-6">
      <div className="grid overflow-hidden rounded-2xl bg-crimson text-on-dark on-dark-focus lg:min-h-[30rem] lg:grid-cols-12">
        <div className="relative px-5 pt-6 sm:px-10 sm:pt-8 lg:order-last lg:col-span-6 lg:flex lg:items-center lg:py-10 lg:pr-10 lg:pl-0">
          {/* The window: eight real products. Phones: two rows of four. Tablets: one row of
              eight. Wide screens: four columns of two, each column set a little lower. */}
          <ul
            aria-hidden
            className="grid w-full grid-cols-4 gap-2.5 sm:grid-cols-8 sm:gap-3 lg:-mt-10 lg:grid-flow-col lg:grid-cols-4 lg:grid-rows-2 lg:gap-4"
          >
            {shots.map((s, i) => (
              <li
                key={s.slug}
                className={`group/tile relative aspect-[4/5] animate-settle overflow-hidden rounded-xl bg-surface shadow-lift motion-reduce:animate-none ${drop[Math.floor(i / 2)]}`}
                style={{ animationDelay: `${140 + i * 60}ms` }}
              >
                <HomePackShot
                  shot={s}
                  preload={i < 4}
                  sizes="(min-width: 1024px) 150px, (min-width: 640px) 12vw, 22vw"
                  className="absolute inset-[6%]"
                  imgClassName="mix-blend-multiply transition-transform duration-500 ease-hover group-hover/tile:scale-108 motion-reduce:transition-none"
                />
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-center px-6 pt-7 pb-8 sm:px-10 sm:pt-8 sm:pb-10 lg:col-span-6 lg:py-12 lg:pr-6 xl:pl-14">
          {parishList && (
            <p className="mb-5 inline-flex items-center gap-2 self-start rounded-full bg-crimson-deep py-1.5 pr-3.5 pl-2.5 text-xs font-semibold sm:text-small">
              <JamaicaFlag />
              Delivering in {parishList}
            </p>
          )}
          <h1 id="home-h1" className="max-w-[16ch] font-display text-h1 font-semibold text-balance">
            Shop for your family in Jamaica.
          </h1>
          <p className="mt-4 max-w-md text-body text-on-crimson-muted">
            Pay in US dollars. We buy it in Jamaica and deliver it to their door.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/shop"
              className="group btn-slide inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-surface px-6 text-small font-semibold whitespace-nowrap text-crimson-deep shadow-lift [--slide:var(--color-blush)] active:translate-y-px"
            >
              Start shopping
              <ArrowRight className="size-icon" aria-hidden />
            </Link>
            <Link
              href="/baskets"
              className="inline-flex min-h-12 items-center justify-center rounded-md border border-blush px-6 text-small font-semibold whitespace-nowrap text-on-dark transition-colors duration-250 hover:bg-crimson-deep active:translate-y-px"
            >
              Ready-made baskets
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
