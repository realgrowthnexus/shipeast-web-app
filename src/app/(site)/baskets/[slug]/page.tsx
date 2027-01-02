import {
  ArrowRight,
  Camera,
  CalendarSync,
  Clock3,
  Gift,
  type LucideIcon,
  MessageSquareText,
  ShoppingBasket,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { Stagger, StaggerItem } from '@/components/motion/reveal'
import { BasketCard } from '@/components/pages/baskets/basket-card'
import { JsonLd } from '@/components/sections/json-ld'
import { AddToBasket } from '@/components/shop/add-to-basket'
import { Breadcrumb, deliveryPromise } from '@/components/shop/breadcrumb'
import { ProductImage } from '@/components/shop/product-image'
import { StockPhoto } from '@/components/site/stock-photo'
import { Badge } from '@/components/ui/badge'
import { actionLink, arrow, btn, chip, iconDisc } from '@/components/ui/kit'
import { PageEnd, PageSection } from '@/components/ui/page-section'
import { buildBasketRows } from '@/lib/baskets'
import { cn } from '@/lib/cn'
import { getBasket, getProducts } from '@/lib/data/catalogue'
import { getActiveZones, getBaskets, getSettings } from '@/lib/data/site'
import { formatClockTime, formatJmd, formatUsd, usdCentsToJmd } from '@/lib/format'
import { earliestCutoff } from '@/lib/home'
import { fitDescription, pageMetadata } from '@/lib/seo'
import { site } from '@/lib/site'
import { atLeastOne } from '@/lib/static-params'
import { basketPhotos } from '@/lib/stock-photos'

export async function generateStaticParams() {
  return atLeastOne(
    'slug',
    (await getBaskets()).map(({ basket }) => basket.slug),
  )
}

export async function generateMetadata({
  params,
}: PageProps<'/baskets/[slug]'>): Promise<Metadata> {
  const found = await getBasket((await params).slug)
  if (!found) return {}
  return pageMetadata({
    title: `${found.basket.name}: Send It to Family in Jamaica`,
    path: `/baskets/${found.basket.slug}`,
    description: fitDescription(
      `${found.basket.description} ${found.itemCount} items for one price in US dollars, bought and delivered in Jamaica.`,
    ),
  })
}

/**
 * One ready-made basket, pages v4 (docs/pages-v4/PLAN-A-shop.md §7): like a product page. The
 * photo is the opening, beside a sticky white buy box (price, saving, add, the facts with icon
 * discs); what's inside as a white card under the photo; then the other baskets.
 */
export default async function BasketPage({ params }: PageProps<'/baskets/[slug]'>) {
  const found = await getBasket((await params).slug)
  if (!found) notFound()
  const [settings, zones, allBaskets, products] = await Promise.all([
    getSettings(),
    getActiveZones(),
    getBaskets(),
    getProducts(),
  ])
  const { basket, contents, itemCount, separateCents } = found
  const missing = contents.filter((c) => c.product.status !== 'visible')
  const saving = separateCents - basket.priceCents
  const photo = basketPhotos[basket.slug]
  const others = allBaskets.filter((b) => b.basket.id !== basket.id).slice(0, 3)
  const cutoff = earliestCutoff(zones)
  const facts: { icon: LucideIcon; text: ReactNode }[] = [
    {
      icon: Gift,
      text: 'Add a gift message at checkout. We print it and hand it over with the basket.',
    },
    {
      icon: Clock3,
      text: cutoff
        ? `${deliveryPromise(zones, formatClockTime(cutoff))} Delivery times are estimates.`
        : 'Delivery is paused for now. Check back soon.',
    },
    { icon: Camera, text: 'You get a photo of the till receipt, and one at the door.' },
    {
      icon: MessageSquareText,
      text: 'Your family gets a WhatsApp message when it’s on the way. Nothing to install.',
    },
    ...(settings.features.monthly_orders
      ? [
          {
            icon: CalendarSync,
            text: (
              <>
                Want this every month?{' '}
                <Link
                  href="/monthly"
                  className="font-semibold text-crimson underline underline-offset-2"
                >
                  Set up a monthly order
                </Link>
              </>
            ),
          },
        ]
      : []),
  ]
  const unavailableIds = new Set(
    buildBasketRows(allBaskets, products)
      .filter((r) => r.unavailable.length > 0)
      .map((r) => r.summary.basket.id),
  )

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: basket.name,
          description: basket.description,
          category: 'Gift baskets and care packages',
          offers: {
            '@type': 'Offer',
            url: `${site.url}/baskets/${basket.slug}`,
            priceCurrency: 'USD',
            price: (basket.priceCents / 100).toFixed(2),
            availability: 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: { '@id': `${site.url}/#business` },
          },
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` },
            { '@type': 'ListItem', position: 2, name: 'Baskets', item: `${site.url}/baskets` },
            { '@type': 'ListItem', position: 3, name: basket.name },
          ],
        }}
      />
      <div className="mx-auto w-full max-w-wide gutter">
        <div className="flex min-h-control items-center pt-2 lg:pt-5 lg:pb-2">
          <Breadcrumb items={[{ href: '/baskets', label: 'Baskets' }, { label: basket.name }]} />
        </div>

        <div className="lg:grid lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-8">
          <div className="lg:col-span-7">
            {photo ? (
              <StockPhoto
                name={photo}
                alt=""
                preload
                sizes="(min-width: 1024px) 720px, 100vw"
                className="photo-loading aspect-[4/3] animate-settle rounded-2xl motion-reduce:animate-none"
              />
            ) : (
              <div className="grid aspect-[4/3] place-items-center rounded-2xl bg-surface-muted">
                <ShoppingBasket className="size-12 text-crimson" aria-hidden />
              </div>
            )}
          </div>

          <aside
            aria-label="Buy this basket"
            className="mt-4 flex flex-col rounded-xl border border-line bg-surface p-5 sm:p-7 lg:sticky lg:top-[calc(var(--header-height)+1.5rem)] lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-start"
          >
            <p className={cn(chip, 'self-start')}>{itemCount} items in one basket</p>
            <h1 className="mt-3 animate-rise font-display text-h2 font-semibold text-balance text-ink motion-reduce:animate-none">
              {basket.name}
            </h1>
            <p className="mt-1 text-small text-ink-body">{basket.description}</p>
            <div className="mt-5 flex animate-rise flex-wrap items-baseline gap-x-3 gap-y-0.5 [animation-delay:60ms] motion-reduce:animate-none">
              <p className="font-display text-title font-semibold text-ink tabular-nums">
                {formatUsd(basket.priceCents)}
              </p>
              {saving > 0 && (
                <p className="text-small text-ink-muted tabular-nums">
                  <s>{formatUsd(separateCents)}</s>
                </p>
              )}
              <p className="text-small font-medium text-ink-muted tabular-nums">
                about {formatJmd(usdCentsToJmd(basket.priceCents, settings.jmdPerUsd))}
              </p>
              {saving > 0 && (
                <p className="w-full text-small font-semibold text-ok tabular-nums">
                  You save {formatUsd(saving)} against buying the items one by one.
                </p>
              )}
            </div>

            <div className="mt-5 animate-rise [animation-delay:120ms] motion-reduce:animate-none">
              {missing.length ? (
                <div className="rounded-lg bg-surface-muted p-4 text-small text-ink">
                  <p className="font-semibold">Not available right now</p>
                  <p className="mt-1 text-ink-body">
                    {missing.map((m) => m.product.name).join(', ')}{' '}
                    {missing.length === 1 ? 'is' : 'are'} out of stock, so this basket can’t be
                    ordered today. You can add the other items one by one.
                  </p>
                  <Link href="/shop" className={cn(btn.outline, 'mt-3')}>
                    Go to the shop
                  </Link>
                </div>
              ) : (
                <AddToBasket kind="basket" id={basket.id} name={basket.name} variant="full" />
              )}
            </div>

            <ul role="list" className="mt-6 flex flex-col gap-4 border-t border-line pt-6">
              {facts.map(({ icon: Icon, text }, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className={iconDisc}>
                    <Icon aria-hidden />
                  </span>
                  <p className="text-small text-ink-body">{text}</p>
                </li>
              ))}
            </ul>
          </aside>

          <section
            aria-labelledby="inside"
            className="mt-4 rounded-xl border border-line bg-surface p-5 sm:p-7 lg:col-span-7 lg:row-start-2 lg:self-start"
          >
            <h2 id="inside" className="font-display text-h3 font-semibold text-ink">
              What’s inside
            </h2>
            <ul className="mt-4 divide-y divide-line">
              {contents.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center gap-4 py-3">
                  <ProductImage
                    src={product.imagePath}
                    alt=""
                    categoryId={product.categoryId}
                    slug={product.slug}
                    sizes="56px"
                    className="w-14 shrink-0 rounded-lg bg-surface-muted"
                    imgClassName="object-contain p-1.5 mix-blend-multiply"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link
                      href={`/product/${product.slug}`}
                      className="text-small font-semibold text-ink underline-offset-4 hover:text-crimson hover:underline"
                    >
                      {product.name}
                    </Link>
                    <span className="text-xs text-ink-muted">{product.size}</span>
                  </div>
                  {product.status !== 'visible' && <Badge tone="warn">Out of stock</Badge>}
                  <span className="text-small font-semibold whitespace-nowrap text-ink tabular-nums">
                    × {quantity}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {others.length > 0 && (
        <PageSection
          id="other-baskets"
          title="Other ready-made baskets"
          action={
            <Link href="/baskets" className={actionLink}>
              All baskets
              <ArrowRight className={arrow} aria-hidden />
            </Link>
          }
        >
          <Stagger className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {others.map((b) => (
              <StaggerItem key={b.basket.id}>
                <BasketCard
                  summary={b}
                  jmdPerUsd={settings.jmdPerUsd}
                  unavailable={unavailableIds.has(b.basket.id)}
                />
              </StaggerItem>
            ))}
          </Stagger>
        </PageSection>
      )}
      <PageEnd />
    </>
  )
}
