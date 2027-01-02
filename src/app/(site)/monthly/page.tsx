import type { Metadata } from 'next'
import Link from 'next/link'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal'
import { BasketCards } from '@/components/pages/guide/basket-cards'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { btn, card } from '@/components/ui/kit'
import { HeroFrame, PageEnd, PageSection } from '@/components/ui/page-section'
import { buildBasketRows } from '@/lib/baskets'
import { getProducts } from '@/lib/data/catalogue'
import { getActiveZones, getBaskets, getSettings } from '@/lib/data/site'
import { formatFee } from '@/lib/format'
import { pickFeaturedBaskets } from '@/lib/home'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Monthly Grocery Orders for Family in Jamaica',
  path: '/monthly',
  description:
    "Send your family's groceries in Jamaica every month: save the basket once, reorder in one tap, pay in US dollars and get receipt and door photos every time.",
})

/**
 * Monthly orders, pages v4 (docs/pages-v4/PLAN-B-guides.md §6): a crimson centred statement,
 * how a repeat order works in three steps, a basket to start from, and what it honestly costs.
 * The wording follows the monthly-orders switch in admin.
 */
export default async function MonthlyPage() {
  const [settings, zones, allBaskets, products] = await Promise.all([
    getSettings(),
    getActiveZones(),
    getBaskets(),
    getProducts(),
  ])
  const monthly = settings.features.monthly_orders
  const unavailable = new Set(
    buildBasketRows(allBaskets, products)
      .filter((r) => r.unavailable.length > 0)
      .map((r) => r.summary.basket.id),
  )
  const featured = pickFeaturedBaskets(allBaskets, unavailable)

  const steps = monthly
    ? [
        { title: 'Pick the basket', line: 'One of ours, or your own from the shop.' },
        { title: 'Pick the day', line: 'Choose the date each month. We charge and shop that day.' },
        {
          title: 'We shop and deliver',
          line: 'Every month, with both photos. Change, skip or stop any time.',
        },
      ]
    : [
        { title: 'Send the first order', line: 'Fill a basket and pay in US dollars.' },
        {
          title: 'Save their address',
          line: 'With a free account, their address, landmark and phone are kept.',
        },
        {
          title: 'Send it again in one tap',
          line: 'Every past order has a Send this again button: same items, same door.',
        },
      ]

  const costs = [
    { term: 'Your basket', value: 'The shop prices you see, in US dollars' },
    ...(settings.taxPercent > 0
      ? [
          {
            term: 'GCT',
            value: `${settings.taxPercent}% on the items, none on delivery`,
          },
        ]
      : []),
    ...zones.map((z) => ({ term: `Delivery to ${z.parish}`, value: formatFee(z) })),
    { term: 'Sending it again', value: 'No extra fee, no subscription' },
  ]

  return (
    <>
      <PageBreadcrumb items={[{ label: 'Monthly orders' }]} />

      <HeroFrame
        id="monthly-title"
        tone="crimson"
        className="flex flex-col items-center justify-center px-6 py-12 text-center sm:px-10 sm:py-14 lg:min-h-[22rem]"
      >
        <div className="flex animate-rise flex-col items-center">
          <h1
            id="monthly-title"
            className="max-w-[18ch] font-display text-h1 font-semibold text-balance"
          >
            {monthly ? 'Set up their basket once' : 'Sending every month?'}
          </h1>
          <p className="mt-4 max-w-md text-body text-on-crimson-muted">
            {monthly
              ? 'Choose the items once, pick a day, and we shop and deliver every month.'
              : 'Make it quick. With a free account, the next order is one tap.'}
          </p>
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/baskets" className={`${btn.onDark} ${btn.lg}`}>
              Choose a basket
            </Link>
            <Link href="/signup" className={`${btn.outlineOnDark} ${btn.lg}`}>
              Create a free account
            </Link>
          </div>
        </div>
      </HeroFrame>

      <PageSection
        id="steps"
        title={monthly ? 'Three steps, then it comes every month' : 'The next order takes a minute'}
        sub="Receipt photo and door photo on every order, the first and the tenth."
      >
        <Stagger as="ol" className="grid gap-3 sm:gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <StaggerItem key={s.title} className={`${card} flex gap-4 p-5 sm:p-6`}>
              <span
                aria-hidden
                className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-muted text-small font-semibold text-crimson tabular-nums"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="text-body font-semibold text-ink">
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.title}
                </h3>
                <p className="mt-1 text-small text-ink-body">{s.line}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </PageSection>

      {featured.length > 0 && (
        <BasketCards
          id="start-baskets"
          title="Start with a basket"
          sub="One price for the lot. Send the same one again next month."
          baskets={featured}
          jmdPerUsd={settings.jmdPerUsd}
        />
      )}

      <section
        aria-labelledby="costs-title"
        className="mx-auto w-full max-w-wide gutter pt-12 md:pt-16"
      >
        <Reveal
          y={0}
          className="grid gap-8 rounded-2xl border border-line bg-surface p-5 sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-12"
        >
          <div className="lg:col-span-7">
            <h2 id="costs-title" className="font-display text-title font-semibold text-balance">
              What a repeat order costs
            </h2>
            <p className="mt-1 text-small text-ink-muted">The same as any order. Nothing added.</p>
            <dl className="mt-6">
              {costs.map((c) => (
                <div
                  key={c.term}
                  className="flex flex-col gap-0.5 border-b border-dashed border-line-strong py-3 last:border-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <dt className="text-small text-ink-muted">{c.term}</dt>
                  <dd className="text-small font-semibold text-ink tabular-nums sm:text-right">
                    {c.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-col justify-center gap-3 lg:col-span-5">
            <p className="text-body font-semibold text-ink">Start their first basket</p>
            <p className="text-small text-ink-body">
              You see the full total, GCT and delivery before you pay.
            </p>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Link href="/baskets" className={btn.primary}>
                Choose a basket
              </Link>
              <Link href="/delivery" className={btn.outline}>
                Delivery fees by community
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
      <PageEnd />
    </>
  )
}
