import {
  ArrowRight,
  Baby,
  Cake,
  Gift,
  PenLine,
  School,
  TreePine,
  type LucideIcon,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal'
import { BasketCards } from '@/components/pages/guide/basket-cards'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { StockPhoto } from '@/components/site/stock-photo'
import { arrow, btn, iconDisc, linkCard } from '@/components/ui/kit'
import { HeroFrame, PageEnd, PageSection } from '@/components/ui/page-section'
import { buildBasketRows } from '@/lib/baskets'
import { getProducts } from '@/lib/data/catalogue'
import { getBaskets, getCategories, getSettings } from '@/lib/data/site'
import { pageMetadata } from '@/lib/seo'
import type { StockPhotoKey } from '@/lib/stock-photos'

export const metadata: Metadata = pageMetadata({
  title: 'Send Gift Baskets to Family in Jamaica',
  path: '/gifts',
  description:
    'Send a birthday, Christmas, back-to-school or new baby basket to family in Jamaica. We shop locally, add your printed gift message and deliver to their door.',
})

/** Basket occasions that make a gift. */
const GIFT_OCCASIONS: string[] = ['christmas', 'baby', 'school']

const tiles: { photo: StockPhotoKey; label: string }[] = [
  { photo: 'giftChristmas', label: 'Christmas' },
  { photo: 'giftBirthday', label: 'Birthdays' },
  { photo: 'giftSchool', label: 'Back to school' },
  { photo: 'catBaby', label: 'New baby' },
]

const noteSteps = [
  {
    title: 'Write it at checkout',
    line: 'A few lines in the gift message box. Sign it the way they know you.',
  },
  {
    title: 'We hand it over',
    line: 'Your message is printed and handed over at the door, with the order.',
  },
  { title: 'You see the moment', line: 'The photo at the door lands on your tracking link.' },
]

/**
 * Gifts and occasions, pages v4 (docs/pages-v4/PLAN-B-guides.md §5): a crimson opening with
 * the four occasions as photo tiles, the occasions as links, the gift baskets in the home look,
 * the gift note, and the page's own next step.
 */
export default async function GiftsPage() {
  const [settings, baskets, categories, products] = await Promise.all([
    getSettings(),
    getBaskets(),
    getCategories(),
    getProducts(),
  ])
  const unavailable = new Set(
    buildBasketRows(baskets, products)
      .filter((r) => r.unavailable.length > 0)
      .map((r) => r.summary.basket.id),
  )
  // Occasion baskets first, topped up with the featured ones, so the row is never one card.
  const buyable = baskets
    .filter((b) => !unavailable.has(b.basket.id))
    .map((b) => ({
      b,
      rank: GIFT_OCCASIONS.includes(b.basket.occasion) ? 0 : b.basket.featured ? 1 : 2,
    }))
    .sort((x, y) => x.rank - y.rank)
    .map(({ b }) => b)
    .slice(0, 3)
  const dept = (slug: string) =>
    categories.some((c) => c.slug === slug && c.count > 0) ? `/shop/${slug}` : '/shop'
  const hasChristmas = buyable.some((b) => b.basket.occasion === 'christmas')

  const occasions: { icon: LucideIcon; title: string; line: string; href: string }[] = [
    {
      icon: TreePine,
      title: 'Christmas',
      line: 'Festive staples. Order a few days ahead in Christmas week.',
      href: hasChristmas ? '#gift-baskets' : '/baskets',
    },
    {
      icon: Cake,
      title: 'Birthdays',
      line: 'Their favourite treats, with a message for the day.',
      href: dept('gibbo-snacks-and-sweets'),
    },
    {
      icon: School,
      title: 'Back to school',
      line: 'Breakfast and lunch-box basics for the new term.',
      href: dept('gibbo-breakfast-and-cereals'),
    },
    {
      icon: Baby,
      title: 'New baby',
      line: 'Diapers, wipes and formula, so the new parents can rest.',
      href: dept('gibbo-baby-and-child-care'),
    },
  ]

  return (
    <>
      <PageBreadcrumb items={[{ label: 'Gifts and occasions' }]} />

      <HeroFrame id="gifts-title" tone="crimson" className="lg:min-h-[26rem]">
        <div className="flex animate-rise flex-col gap-6 px-6 pt-8 sm:px-10 sm:pt-10 lg:flex-row lg:items-end lg:justify-between lg:px-14 lg:pt-12">
          <div>
            <h1
              id="gifts-title"
              className="max-w-[18ch] font-display text-h1 font-semibold text-balance"
            >
              Gifts for the days you can&rsquo;t be there
            </h1>
            <p className="mt-4 max-w-md text-body text-on-crimson-muted">
              A basket at their door, with your own message handed over with it.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <a
              href={buyable.length ? '#gift-baskets' : '/baskets'}
              className={`group ${btn.onDark} ${btn.lg}`}
            >
              See gift baskets
              <ArrowRight className={arrow} aria-hidden />
            </a>
            <Link href="/shop" className={`${btn.outlineOnDark} ${btn.lg}`}>
              Start shopping
            </Link>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-3 px-6 pt-8 pb-6 sm:px-10 sm:pb-10 md:grid-cols-4 md:gap-4 lg:px-14 lg:pb-12">
          {tiles.map((t, i) => (
            <li
              key={t.label}
              className="animate-settle rounded-xl bg-surface p-1.5 shadow-lift motion-reduce:animate-none"
              style={{ animationDelay: `${140 + i * 60}ms` }}
            >
              <StockPhoto
                name={t.photo}
                alt=""
                preload={i < 2}
                sizes="(min-width: 1280px) 280px, (min-width: 768px) 22vw, 44vw"
                className="photo-loading aspect-[4/3] rounded-lg"
              />
              <p className="px-2 pt-2 pb-1 text-small font-semibold text-ink">{t.label}</p>
            </li>
          ))}
        </ul>
      </HeroFrame>

      <PageSection
        id="occasions"
        title="Pick the occasion"
        sub="Each one opens the right aisle or basket."
      >
        <Stagger className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {occasions.map(({ icon: Icon, title, line, href }) => (
            <StaggerItem key={title}>
              <Link
                href={href}
                className={`${linkCard} h-full flex-row gap-4 p-5 sm:flex-col sm:gap-0 sm:p-6`}
              >
                <span className={iconDisc}>
                  <Icon aria-hidden />
                </span>
                <div className="sm:mt-4">
                  <h3 className="flex items-center gap-1 text-body font-semibold text-ink transition-colors duration-200 group-hover:text-crimson">
                    {title}
                    <ArrowRight className={`${arrow} text-crimson`} aria-hidden />
                  </h3>
                  <p className="mt-1 text-small text-ink-body">{line}</p>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </PageSection>

      {buyable.length > 0 && (
        <BasketCards
          id="gift-baskets"
          title="Baskets for the occasion"
          sub="One price, added in a tap. Add your message at checkout."
          baskets={buyable}
          jmdPerUsd={settings.jmdPerUsd}
        />
      )}

      <section
        aria-labelledby="note-title"
        className="mx-auto w-full max-w-wide gutter pt-12 md:pt-16"
      >
        <Reveal
          y={0}
          className="grid overflow-hidden rounded-2xl border border-line bg-surface lg:grid-cols-12"
        >
          <div className="p-5 sm:p-8 lg:col-span-6 lg:p-12">
            <h2 id="note-title" className="font-display text-title font-semibold text-balance">
              Your words, at their door
            </h2>
            <p className="mt-1 text-small text-ink-muted">
              Any order can carry a gift message, not only baskets.
            </p>
            <ol className="mt-6 space-y-4">
              {noteSteps.map((s, i) => (
                <li key={s.title} className="flex gap-3">
                  <span
                    aria-hidden
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-semibold text-crimson tabular-nums"
                  >
                    {i + 1}
                  </span>
                  <span>
                    <span className="block text-small font-semibold text-ink">{s.title}</span>
                    <span className="block text-small text-ink-body">{s.line}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="grid place-items-center bg-surface-muted p-8 lg:col-span-6 lg:p-12">
            <figure className="w-full max-w-xs rounded-lg bg-surface p-6 shadow-lift">
              <p className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
                <Gift className="size-icon-sm text-crimson" aria-hidden />
                Gift message, example
              </p>
              <blockquote className="mt-4 border-t border-dashed border-line-strong pt-4 text-body text-ink">
                Happy birthday, Mama. Wish I was there to cook with you. Love, Andre
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-1.5 text-xs text-ink-muted">
                <PenLine className="size-icon-sm" aria-hidden />
                Printed and handed over with the order
              </figcaption>
            </figure>
          </div>
        </Reveal>
      </section>

      <section
        aria-labelledby="ask-title"
        className="mx-auto w-full max-w-wide gutter pt-12 md:pt-16"
      >
        <Reveal
          y={0}
          className="flex flex-col gap-5 rounded-2xl border border-line bg-surface p-5 sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:p-10"
        >
          <div>
            <h2 id="ask-title" className="font-display text-title font-semibold text-balance">
              Something they love that isn&rsquo;t in the shop?
            </h2>
            <p className="mt-1 max-w-md text-small text-ink-muted">
              Tell us what it is and we&rsquo;ll look for it at the store.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={settings.features.item_requests ? '/request' : '/contact'}
              className={btn.primary}
            >
              Ask us to find an item
            </Link>
            <Link href="/shop" className={btn.outline}>
              Browse the shop
            </Link>
          </div>
        </Reveal>
      </section>
      <PageEnd />
    </>
  )
}
