import { Gift, ShoppingBasket } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Stagger, StaggerItem } from '@/components/motion/reveal'
import { BasketCard } from '@/components/pages/baskets/basket-card'
import { BasketItems } from '@/components/pages/baskets/basket-items'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { btn, card, heroChip, iconDisc } from '@/components/ui/kit'
import { HeroFrame, PageEnd, PageSection } from '@/components/ui/page-section'
import { buildBasketRows } from '@/lib/baskets'
import { cn } from '@/lib/cn'
import { getProducts } from '@/lib/data/catalogue'
import { getBaskets, getSettings } from '@/lib/data/site'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Grocery and Care Baskets for Family in Jamaica',
  path: '/baskets',
  description:
    'Ready-made grocery, baby and pharmacy baskets for family in Jamaica, at one price in US dollars. See every item; we shop and deliver in St. Thomas and Kingston.',
})

/**
 * Ready-made baskets, pages v4 (docs/pages-v4/PLAN-A-shop.md §6): a centred crimson statement
 * with the baskets themselves in a row inside it, then every basket opened up as a white table
 * at today's shop prices, and the gift note. Every loader is cached, so the page prerenders; the
 * add buttons are the only client parts.
 */
export default async function BasketsPage() {
  const [settings, summaries, products] = await Promise.all([
    getSettings(),
    getBaskets(),
    getProducts(),
  ])
  const rows = buildBasketRows(summaries, products)
  const allSave = rows.length > 0 && rows.every((r) => r.savingCents > 0)

  return (
    <>
      <PageBreadcrumb items={[{ label: 'Ready-made baskets' }]} />
      <HeroFrame
        id="baskets-title"
        className="px-5 pt-8 pb-5 sm:px-8 sm:pt-10 sm:pb-8 lg:px-10 lg:pb-10"
      >
        <div className="mx-auto flex max-w-2xl animate-rise flex-col items-center text-center motion-reduce:animate-none">
          <p className={cn(heroChip, 'self-center')}>One price, bought in Jamaica</p>
          <h1
            id="baskets-title"
            className="mt-5 max-w-[18ch] font-display text-h1 font-semibold text-balance"
          >
            Ready-made baskets
          </h1>
          <p className="mt-3 max-w-xl text-body text-balance text-on-crimson-muted">
            {rows.length
              ? `Packed around a real need and added in one tap.${allSave ? ' Each costs less than the same items bought one by one.' : ''}`
              : 'New baskets are on the way. In the meantime, fill a basket yourself from the shop.'}
          </p>
          {!rows.length && (
            <Link href="/shop" className={cn(btn.onDark, btn.lg, 'mt-6')}>
              Shop single items
            </Link>
          )}
        </div>
        {rows.length > 0 && (
          <ul className="-mx-5 mt-8 rail scroll-px-5 gap-3 px-5 pt-1 pb-4 sm:-mx-8 sm:scroll-px-8 sm:gap-4 sm:px-8 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0 lg:mt-10 lg:gap-5">
            {rows.map((row, i) => (
              <li
                key={row.summary.basket.id}
                className="w-[80%] shrink-0 animate-settle motion-reduce:animate-none sm:w-[56%] md:w-auto"
                style={{ animationDelay: `${140 + i * 60}ms` }}
              >
                <BasketCard
                  summary={row.summary}
                  jmdPerUsd={settings.jmdPerUsd}
                  unavailable={row.unavailable.length > 0}
                  onCrimson
                  eager={i < 2}
                />
              </li>
            ))}
          </ul>
        )}
      </HeroFrame>

      {rows.length > 0 ? (
        <>
          <PageSection
            id="inside"
            title="What’s inside"
            sub="Every item at today’s shop price, so you can see the saving."
          >
            <Stagger className="grid gap-3 sm:gap-4 lg:grid-cols-3">
              {rows.map((row) => (
                <StaggerItem key={row.summary.basket.id} className={cn(card, 'p-5 sm:p-6')}>
                  <div className="mb-4 flex items-start gap-3">
                    <span className={iconDisc}>
                      <ShoppingBasket aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-body font-semibold text-ink">
                        <Link
                          href={`/baskets/${row.summary.basket.slug}`}
                          className="underline-offset-4 hover:text-crimson hover:underline"
                        >
                          {row.summary.basket.name}
                        </Link>
                      </h3>
                      <p className="text-small text-ink-muted">{row.summary.basket.description}</p>
                    </div>
                  </div>
                  <BasketItems row={row} />
                </StaggerItem>
              ))}
            </Stagger>
          </PageSection>
          <div className="mx-auto w-full max-w-wide gutter pt-6">
            <p className="flex items-center gap-3 text-small text-ink-body">
              <span className={iconDisc}>
                <Gift aria-hidden />
              </span>
              Add a gift message at checkout. We print it and hand it over with the basket.
            </p>
          </div>
        </>
      ) : null}
      <PageEnd />
    </>
  )
}
