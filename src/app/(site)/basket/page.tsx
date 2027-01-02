import {
  ArrowRight,
  Clock,
  LockKeyhole,
  Minus,
  Plus,
  ShoppingBasket,
  Store,
  Tag,
  Trash2,
  TriangleAlert,
  X,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { FlowColumn, FlowTitle, Note, flowCard } from '@/components/account/flow'
import { KitButton, KitLink } from '@/components/account/kit-button'
import { HomePackShot } from '@/components/home/pack-shot'
import { Stagger, StaggerItem } from '@/components/motion/reveal'
import { CategoryIcon } from '@/components/site/category-icon'
import { ProductImage } from '@/components/shop/product-image'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/card'
import { actionLink, arrow, chip, field, packWell } from '@/components/ui/kit'
import { PageEnd, PageSection } from '@/components/ui/page-section'
import {
  applyPromo,
  chooseArea,
  chooseParish,
  removeFromBasket,
  removePromo,
  updateQuantity,
} from '@/lib/basket/actions'
import { readBasket } from '@/lib/basket/cookie'
import {
  activeAreas,
  areaFeeCents,
  priceBasket,
  type PricedBasket,
  type PricedLine,
} from '@/lib/basket/pricing'
import { MAX_QUANTITY } from '@/lib/basket/state'
import { getCatalogue } from '@/lib/data/catalogue'
import { getCategories, getSettings } from '@/lib/data/site'
import { earliestCutoff, pickHomeDepartments } from '@/lib/home'
import { departmentShots, homeDepartments } from '@/lib/home-picks'
import { isOrderNumber } from '@/lib/ids'
import { STORES } from '@/lib/stores'
import { formatClockTime, formatJmd, formatUsd, usdCentsToJmd } from '@/lib/format'
import { SubmitOnChangeSelect } from './submit-on-change'

export const metadata: Metadata = {
  title: 'Your basket',
  robots: { index: false },
}

export default function BasketPage({ searchParams }: PageProps<'/basket'>) {
  return (
    <>
      <FlowColumn>
        <FlowTitle
          title="Your basket"
          action={
            <Link href="/shop" className={actionLink}>
              Keep shopping
              <ArrowRight className={arrow} aria-hidden />
            </Link>
          }
        />
      </FlowColumn>
      <Suspense fallback={<BasketSkeleton />}>
        <BasketView searchParams={searchParams} />
      </Suspense>
      <PageEnd />
    </>
  )
}

async function BasketView({
  searchParams,
}: {
  searchParams: PageProps<'/basket'>['searchParams']
}) {
  // Pricing and delivery days read the clock, so this part always renders per request.
  await connection()
  const [state, catalogue, settings, sp] = await Promise.all([
    readBasket(),
    getCatalogue(),
    getSettings(),
    searchParams,
  ])
  const reordered = typeof sp.from === 'string' && isOrderNumber(sp.from) ? sp.from : null
  const priced = priceBasket(state, catalogue)
  const rate = settings.jmdPerUsd

  if (!priced.lines.length) return <EmptyBasket />

  const activeZones = catalogue.zones.filter((z) => z.active)
  const zoneFeeLabel = (z: (typeof activeZones)[number]) => {
    const fees = activeAreas(z).map((a) => areaFeeCents(a.feeJmd, rate))
    return fees.length
      ? `from ${formatUsd(Math.min(...fees))}`
      : `${formatUsd(z.feeCents)} delivery`
  }
  const areas = priced.zone ? activeAreas(priced.zone) : []
  const whatsapp = settings.whatsapp
  const cutoff = priced.zone?.cutoffTime ?? earliestCutoff(activeZones)
  const store = priced.stores.length === 1 ? STORES[priced.stores[0]] : null

  return (
    <FlowColumn className="pt-6 pb-16 md:pt-6 lg:pb-0">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <section
          aria-labelledby="items"
          className="flex animate-rise flex-col gap-3 [animation-delay:60ms] sm:gap-4"
        >
          {reordered && (
            <Alert tone="info" title={`We added the items from order ${reordered}`}>
              Prices are today’s, so the total may differ a little from last time.
            </Alert>
          )}
          {priced.stores.length > 1 && (
            <Alert tone="warn" title="Your basket has items from two stores">
              Each order is bought at one store. Remove one store’s items to check out, then order
              them separately.
            </Alert>
          )}
          {priced.hasUnavailable && (
            <Alert tone="warn" title="Some items aren’t available today">
              Remove them to continue. You aren’t charged for them.
            </Alert>
          )}
          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-3 sm:px-6 sm:py-4">
              <h2 id="items" className="text-body font-semibold text-ink">
                Items{' '}
                <span className="font-normal text-ink-muted tabular-nums">
                  ({priced.itemCount})
                </span>
              </h2>
              {store && (
                <span className={chip}>
                  <Store className="size-3.5 text-crimson" aria-hidden />
                  Bought at {store.place}
                </span>
              )}
            </div>
            <ul className="divide-y divide-line">
              {priced.lines.map((line) => (
                <BasketLineRow key={`${line.kind}-${line.id}`} line={line} rate={rate} />
              ))}
            </ul>
          </div>
          <div className="grid gap-3 pt-1 sm:grid-cols-2 sm:gap-4">
            <Note icon={<Store aria-hidden />} title="One store per order">
              Each order is bought at one store, so a basket holds one store’s items.
            </Note>
            {cutoff && (
              <Note icon={<Clock aria-hidden />} title={`Order by ${formatClockTime(cutoff)}`}>
                Same-day delivery when you order by {formatClockTime(cutoff)}, Jamaica time.
                Delivery times are estimates.
              </Note>
            )}
          </div>
        </section>

        <aside
          aria-labelledby="summary"
          className={`${flowCard} flex animate-rise flex-col gap-5 [animation-delay:120ms] lg:sticky lg:top-28`}
        >
          <div>
            <h2 id="summary" className="text-h3 font-semibold text-ink">
              Order summary
            </h2>
            <p className="mt-1 text-small text-ink-muted">
              Choose where it goes to see the delivery fee.
            </p>
          </div>

          {/* Keyed so React's post-action form reset shows the saved parish, not the first one. */}
          <form
            key={priced.zone?.id ?? 'none'}
            action={chooseParish}
            className="flex flex-col gap-1.5"
          >
            <label htmlFor="zoneId" className="text-small font-semibold text-ink">
              Delivering to
            </label>
            <div className="flex gap-2 [&>div]:flex-1">
              <SubmitOnChangeSelect
                id="zoneId"
                name="zoneId"
                defaultValue={priced.zone?.id ?? ''}
                className="flex-1"
              >
                <option value="" disabled>
                  Choose a parish
                </option>
                {activeZones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.parish}, {zoneFeeLabel(z)}
                  </option>
                ))}
              </SubmitOnChangeSelect>
              <noscript>
                <KitButton type="submit" variant="soft">
                  Set
                </KitButton>
              </noscript>
            </div>
            {areas.length === 0 && (
              <p className="text-small text-ink-muted">
                {priced.zone
                  ? `Same-day delivery when you order by ${formatClockTime(priced.zone.cutoffTime)}, Jamaica time.`
                  : `We deliver to ${activeZones.map((z) => z.parish).join(' and ')} for now.`}
              </p>
            )}
          </form>

          {priced.zone && areas.length > 0 && (
            // Keyed like the parish form, so the saved community shows after the action.
            <form
              key={`${priced.zone.id}-${priced.area?.id ?? 'none'}`}
              action={chooseArea}
              className="-mt-2 flex flex-col gap-1.5"
            >
              <label htmlFor="areaId" className="text-small font-semibold text-ink">
                Community in {priced.zone.parish}
              </label>
              <div className="flex gap-2 [&>div]:flex-1">
                <SubmitOnChangeSelect
                  id="areaId"
                  name="areaId"
                  defaultValue={priced.area?.id ?? ''}
                  aria-describedby="areaHelp"
                  className="flex-1"
                >
                  <option value="" disabled>
                    Choose a community
                  </option>
                  {areas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}, {formatUsd(areaFeeCents(a.feeJmd, rate))}
                    </option>
                  ))}
                </SubmitOnChangeSelect>
                <noscript>
                  <KitButton type="submit" variant="soft">
                    Set
                  </KitButton>
                </noscript>
              </div>
              <p id="areaHelp" className="text-small text-ink-muted">
                {priced.area
                  ? `Same-day delivery when you order by ${formatClockTime(priced.zone.cutoffTime)}, Jamaica time.`
                  : 'The delivery fee depends on how far the community is from our driver.'}{' '}
                {whatsapp && (
                  <>
                    Not on the list?{' '}
                    <a
                      href={`https://wa.me/${whatsapp}`}
                      className="font-semibold text-crimson underline-offset-2 hover:underline"
                    >
                      Ask us on WhatsApp
                    </a>
                    .
                  </>
                )}
              </p>
            </form>
          )}

          <PromoForm priced={priced} />

          <Totals priced={priced} rate={rate} />

          {priced.shortOfMinimumCents > 0 && priced.zone && (
            <Note icon={<TriangleAlert aria-hidden />}>
              Add {formatUsd(priced.shortOfMinimumCents)} more to reach the{' '}
              {formatUsd(priced.zone.minOrderCents)} minimum for {priced.zone.parish}.
            </Note>
          )}

          <div className="hidden flex-col gap-4 lg:flex">
            <CheckoutButton priced={priced} />
            <Note icon={<LockKeyhole aria-hidden />}>
              You pay on the next step, with PayPal, a card or a bank transfer.
            </Note>
          </div>
        </aside>
      </div>

      {/* Phones: total and checkout stay in reach while scrolling the list. */}
      <div className="fixed inset-x-0 bottom-0 z-sticky flex items-center gap-4 border-t border-line bg-surface px-4 py-3 lg:hidden">
        <div className="flex flex-col leading-tight">
          <span className="text-xs text-ink-muted">Total</span>
          <span className="text-price font-semibold text-ink tabular-nums">
            {formatUsd(priced.totalCents)}
          </span>
        </div>
        <CheckoutButton priced={priced} className="flex-1" compact />
      </div>
    </FlowColumn>
  )
}

/** Nothing in the basket: one clear way on, then the departments the home page shows. */
async function EmptyBasket() {
  const categories = await getCategories()
  const departments = pickHomeDepartments(categories, homeDepartments, 6)
  return (
    <>
      <FlowColumn className="pt-6 md:pt-6">
        <div
          className={`${flowCard} flex animate-rise flex-col items-center gap-3 py-10 text-center [animation-delay:60ms] sm:py-12`}
        >
          <span className="grid size-14 place-items-center rounded-full bg-surface-muted text-crimson">
            <ShoppingBasket className="size-7" aria-hidden />
          </span>
          <h2 className="text-h3 font-semibold text-ink">Your basket is empty</h2>
          <p className="max-w-md text-small text-ink-muted">
            Add groceries, household and pharmacy items, and we buy them in Jamaica on the day we
            deliver.
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <KitLink href="/shop" lg>
              Start shopping
              <ArrowRight className={arrow} aria-hidden />
            </KitLink>
            <KitLink href="/baskets" variant="outline" lg>
              Ready-made baskets
            </KitLink>
          </div>
        </div>
      </FlowColumn>
      {departments.length > 0 && (
        <PageSection
          id="basket-departments"
          title="Shop by department"
          sub="Real products from the stores we shop at."
          action={
            <Link href="/shop" className={actionLink}>
              <span className="sm:hidden">
                See all<span className="sr-only"> departments</span>
              </span>
              <span className="hidden sm:inline">All departments</span>
              <ArrowRight className={arrow} aria-hidden />
            </Link>
          }
        >
          <Stagger className="grid grid-cols-3 gap-3 sm:gap-4 md:grid-cols-6">
            {departments.map((c) => {
              const shot = departmentShots[c.slug]
              return (
                <StaggerItem key={c.id}>
                  <Link
                    href={`/shop/${c.slug}`}
                    className="group relative flex h-full card-rise flex-col overflow-hidden rounded-xl border border-line bg-surface hover:border-line-hover"
                  >
                    <span className="relative m-1.5 grid aspect-square place-items-center overflow-hidden rounded-lg bg-surface-muted sm:m-2">
                      {shot ? (
                        <HomePackShot
                          shot={shot}
                          sizes="(min-width: 768px) 180px, 30vw"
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
                </StaggerItem>
              )
            })}
          </Stagger>
        </PageSection>
      )}
    </>
  )
}

function BasketLineRow({ line, rate }: { line: PricedLine; rate: number }) {
  const hidden = (
    <>
      <input type="hidden" name="kind" value={line.kind} />
      <input type="hidden" name="id" value={line.id} />
    </>
  )
  const step =
    'grid size-control cursor-pointer place-items-center text-crimson transition-colors duration-200 hover:bg-surface-muted disabled:cursor-not-allowed disabled:text-ink-disabled disabled:hover:bg-transparent'
  return (
    <li className="group flex gap-3 px-4 py-4 sm:gap-5 sm:px-6">
      <Link
        href={line.href}
        tabIndex={-1}
        aria-hidden
        className={`${packWell} w-20 shrink-0 self-start sm:w-24`}
      >
        {line.kind === 'product' ? (
          <ProductImage
            src={line.imagePath}
            alt=""
            categoryId={line.categoryId ?? undefined}
            slug={line.href.replace('/product/', '')}
            sizes="96px"
            className="absolute inset-0 aspect-auto rounded-none bg-transparent"
            imgClassName="object-contain p-2 mix-blend-multiply transition-transform duration-500 ease-hover group-hover:scale-110 motion-reduce:transition-none"
          />
        ) : (
          <ShoppingBasket className="size-8 text-crimson" strokeWidth={1.75} aria-hidden />
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-0.5 pt-0.5">
            <Link
              href={line.href}
              className="text-small font-semibold text-ink transition-colors duration-200 hover:text-crimson sm:text-body"
            >
              {line.name}
            </Link>
            <span className="text-xs text-ink-muted">
              {[line.detail, `${formatUsd(line.unitCents)} each`].filter(Boolean).join(', ')}
            </span>
          </div>
          <form action={removeFromBasket} className="-mt-2 -mr-2 shrink-0">
            {hidden}
            <button
              type="submit"
              title="Remove"
              className="flex min-h-control min-w-control cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 text-small font-semibold text-ink-muted transition-colors duration-200 hover:bg-surface-muted hover:text-danger"
            >
              <Trash2 className="size-4" aria-hidden />
              <span className="max-sm:sr-only">Remove</span>
              <span className="sr-only"> {line.name}</span>
            </button>
          </form>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          {line.available ? (
            <div
              role="group"
              aria-label={`Quantity of ${line.name}`}
              className="inline-flex items-center overflow-hidden rounded-md border border-line-strong bg-surface"
            >
              <form action={updateQuantity}>
                {hidden}
                <input type="hidden" name="quantity" value={line.quantity - 1} />
                <button
                  type="submit"
                  className={step}
                  aria-label={line.quantity === 1 ? `Remove ${line.name}` : 'Remove one'}
                >
                  <Minus className="size-4" aria-hidden />
                </button>
              </form>
              <span className="w-9 text-center text-small font-semibold text-ink tabular-nums">
                {line.quantity}
              </span>
              <form action={updateQuantity}>
                {hidden}
                <input type="hidden" name="quantity" value={line.quantity + 1} />
                <button
                  type="submit"
                  className={step}
                  disabled={line.quantity >= MAX_QUANTITY}
                  aria-label="Add one"
                >
                  <Plus className="size-4" aria-hidden />
                </button>
              </form>
            </div>
          ) : (
            <span className="text-small text-ink-muted">Out of stock today</span>
          )}
          {line.available ? (
            <span className="text-right leading-tight">
              <span className="block text-price font-semibold text-ink tabular-nums">
                {formatUsd(line.totalCents)}
              </span>
              <span className="mt-0.5 block text-xs text-ink-muted tabular-nums">
                about {formatJmd(usdCentsToJmd(line.totalCents, rate))}
              </span>
            </span>
          ) : (
            <Badge tone="warn">Not available</Badge>
          )}
        </div>
      </div>
    </li>
  )
}

function PromoForm({ priced }: { priced: PricedBasket }) {
  const { promo } = priced
  if (promo.status === 'applied') {
    return (
      <div className="flex items-center gap-3 rounded-lg bg-ok-tint p-3 text-small">
        <Tag className="size-4 shrink-0 text-ok" aria-hidden />
        <div className="flex flex-1 flex-col">
          <span className="font-semibold text-ok">{promo.code}</span>
          <span className="text-ink">{promo.description}</span>
        </div>
        <form action={removePromo}>
          <button
            type="submit"
            className="grid size-control cursor-pointer place-items-center rounded-md text-ink-muted transition-colors duration-200 hover:bg-surface"
          >
            <X className="size-4" aria-hidden />
            <span className="sr-only">Remove code {promo.code}</span>
          </button>
        </form>
      </div>
    )
  }
  const error = promo.status === 'rejected' ? promo.reason : undefined
  return (
    <form
      key={promo.status === 'rejected' ? promo.code : 'empty'}
      action={applyPromo}
      className="flex flex-col gap-1.5"
    >
      <label htmlFor="code" className="text-small font-semibold text-ink">
        Promo code <span className="font-normal text-ink-muted">(optional)</span>
      </label>
      <div className="flex gap-2">
        <input
          id="code"
          name="code"
          defaultValue={promo.status === 'rejected' ? promo.code : ''}
          autoCapitalize="characters"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'code-error' : undefined}
          className={`${field} min-w-0 flex-1 uppercase`}
        />
        <KitButton type="submit" variant="soft" className="h-12">
          Apply
        </KitButton>
      </div>
      {error && (
        <p id="code-error" className="text-small font-medium text-danger">
          {error}
        </p>
      )}
    </form>
  )
}

function Totals({ priced, rate }: { priced: PricedBasket; rate: number }) {
  const row = 'flex justify-between gap-4'
  return (
    <dl className="flex flex-col gap-2 border-t border-line pt-4 text-small text-ink-body">
      <div className={row}>
        <dt>Items ({priced.itemCount})</dt>
        <dd className="text-ink tabular-nums">{formatUsd(priced.subtotalCents)}</dd>
      </div>
      {priced.discountCents > 0 && (
        <div className={`${row} text-ok`}>
          <dt>Promo discount</dt>
          <dd className="tabular-nums">-{formatUsd(priced.discountCents)}</dd>
        </div>
      )}
      {priced.taxCents > 0 && (
        <div className={row}>
          <dt>GCT ({priced.taxPercent}%) on items</dt>
          <dd className="text-ink tabular-nums">{formatUsd(priced.taxCents)}</dd>
        </div>
      )}
      <div className={row}>
        <dt>
          Delivery
          {priced.taxCents > 0 && <span className="text-ink-muted"> (no GCT)</span>}
        </dt>
        <dd className="text-right text-ink tabular-nums">
          {priced.deliveryCents === null ? (
            <span className="text-ink-muted">
              {priced.needsArea ? 'Choose a community' : 'Choose a parish'}
            </span>
          ) : (
            formatUsd(priced.deliveryCents)
          )}
        </dd>
      </div>
      <div className={`${row} mt-1 items-baseline border-t border-line pt-3`}>
        <dt className="text-body font-semibold text-ink">Total</dt>
        <dd className="text-right leading-tight">
          <span className="block text-price font-semibold text-ink tabular-nums">
            {formatUsd(priced.totalCents)}
          </span>
          <span className="mt-0.5 block text-xs text-ink-muted tabular-nums">
            about {formatJmd(usdCentsToJmd(priced.totalCents, rate))}
          </span>
        </dd>
      </div>
    </dl>
  )
}

function checkoutBlocker(priced: PricedBasket): string | null {
  if (priced.stores.length > 1) return 'Keep items from one store'
  if (priced.hasUnavailable) return 'Remove unavailable items first'
  if (!priced.zone) return 'Choose a parish first'
  if (priced.needsArea) return 'Choose a community first'
  if (priced.shortOfMinimumCents > 0) return `Add ${formatUsd(priced.shortOfMinimumCents)} more`
  return null
}

function CheckoutButton({
  priced,
  className,
  compact,
}: {
  priced: PricedBasket
  className?: string
  compact?: boolean
}) {
  const blocker = checkoutBlocker(priced)
  if (blocker) {
    return (
      <KitButton lg={!compact} block disabled className={className}>
        {blocker}
      </KitButton>
    )
  }
  return (
    <KitLink href="/checkout" lg={!compact} block className={`group ${className ?? ''}`}>
      Go to checkout
      <ArrowRight className={arrow} aria-hidden />
    </KitLink>
  )
}

function BasketSkeleton() {
  return (
    <FlowColumn className="pt-6 md:pt-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]" aria-hidden>
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    </FlowColumn>
  )
}
