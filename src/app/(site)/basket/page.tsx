import { Minus, Plus, ShoppingBasket, Tag, Trash2, X } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { ProductImage } from '@/components/shop/product-image'
import { Container, PageIntro } from '@/components/site/page-intro'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button, ButtonLink } from '@/components/ui/button'
import { EmptyState, Skeleton } from '@/components/ui/card'
import { Input } from '@/components/ui/field'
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
import { getSettings } from '@/lib/data/site'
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
      <PageIntro title="Your basket" />
      <Container className="section-sm">
        <Suspense fallback={<BasketSkeleton />}>
          <BasketView searchParams={searchParams} />
        </Suspense>
      </Container>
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

  if (!priced.lines.length) {
    return (
      <EmptyState
        icon={<ShoppingBasket aria-hidden />}
        title="Your basket is empty"
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <ButtonLink href="/shop">Start shopping</ButtonLink>
            <ButtonLink href="/baskets" variant="outline">
              Ready-made baskets
            </ButtonLink>
          </div>
        }
      >
        Add groceries, household and pharmacy items, and we’ll buy them in Jamaica on the day we
        deliver.
      </EmptyState>
    )
  }

  const activeZones = catalogue.zones.filter((z) => z.active)
  const zoneFeeLabel = (z: (typeof activeZones)[number]) => {
    const fees = activeAreas(z).map((a) => areaFeeCents(a.feeJmd, rate))
    return fees.length
      ? `from ${formatUsd(Math.min(...fees))}`
      : `${formatUsd(z.feeCents)} delivery`
  }
  const areas = priced.zone ? activeAreas(priced.zone) : []
  const whatsapp = settings.whatsapp

  return (
    <div className="grid gap-8 pb-24 lg:grid-cols-[1fr_24rem] lg:pb-0">
      <section aria-labelledby="items" className="flex flex-col gap-4">
        <h2 id="items" className="sr-only">
          Items
        </h2>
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
        <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {priced.lines.map((line) => (
            <BasketLineRow key={`${line.kind}-${line.id}`} line={line} rate={rate} />
          ))}
        </ul>
        <Link
          href="/shop"
          className="self-start font-semibold text-crimson underline-offset-2 hover:underline"
        >
          Keep shopping
        </Link>
      </section>

      <aside
        aria-labelledby="summary"
        className="flex flex-col gap-5 self-start rounded-lg border border-line bg-surface p-card-lg lg:sticky lg:top-24"
      >
        <div>
          <h2 id="summary" className="text-h3 text-ink">
            Order summary
          </h2>
          {priced.stores.length === 1 && (
            <p className="mt-1 text-small text-ink-muted">
              Bought at {STORES[priced.stores[0]].place}
            </p>
          )}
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
              <Button type="submit" variant="secondary">
                Set
              </Button>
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
                <Button type="submit" variant="secondary">
                  Set
                </Button>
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
          <p className="rounded-md bg-warn-tint p-3 text-small text-ink">
            Add {formatUsd(priced.shortOfMinimumCents)} more to reach the{' '}
            {formatUsd(priced.zone.minOrderCents)} minimum for {priced.zone.parish}.
          </p>
        )}

        <CheckoutButton priced={priced} className="hidden lg:flex" />
      </aside>

      {/* Phones: total and checkout stay in reach while scrolling the list. */}
      <div className="fixed inset-x-0 bottom-0 z-sticky flex items-center gap-4 border-t border-line bg-surface px-4 py-3 lg:hidden">
        <div className="flex flex-col leading-tight">
          <span className="text-xs text-ink-muted">Total</span>
          <span className="text-h3 text-ink tabular-nums">{formatUsd(priced.totalCents)}</span>
        </div>
        <CheckoutButton priced={priced} className="flex-1" compact />
      </div>
    </div>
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
    'grid size-control place-items-center text-crimson hover:bg-surface-muted disabled:text-ink-disabled disabled:hover:bg-transparent'
  return (
    <li className="flex gap-3 p-3 sm:gap-4">
      {line.kind === 'product' ? (
        <ProductImage
          src={line.imagePath}
          alt=""
          categoryId={line.categoryId ?? undefined}
          slug={line.href.replace('/product/', '')}
          sizes="96px"
          className="w-20 shrink-0 self-start sm:w-24"
        />
      ) : (
        <div className="grid aspect-[4/3] w-20 shrink-0 place-items-center self-start rounded-md bg-crimson text-xs font-bold text-on-dark sm:w-24">
          Basket
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <div className="flex min-w-0 flex-col">
            <Link href={line.href} className="font-semibold text-ink hover:text-crimson">
              {line.name}
            </Link>
            <span className="text-small text-ink-muted">
              {line.detail} · {formatUsd(line.unitCents)} each
            </span>
          </div>
          {line.available ? (
            <span className="text-right leading-tight">
              <span className="block font-semibold text-ink tabular-nums">
                {formatUsd(line.totalCents)}
              </span>
              <span className="block text-xs text-ink-muted tabular-nums">
                about {formatJmd(usdCentsToJmd(line.totalCents, rate))}
              </span>
            </span>
          ) : (
            <Badge tone="warn">Not available</Badge>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          {line.available ? (
            <div
              role="group"
              aria-label={`Quantity of ${line.name}`}
              className="inline-flex items-center overflow-hidden rounded-md border-control border-line-strong bg-surface"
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
              <span className="w-9 text-center font-bold text-ink tabular-nums">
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
          <form action={removeFromBasket}>
            {hidden}
            <button
              type="submit"
              className="flex min-h-control items-center gap-1.5 rounded-md px-2 text-small font-semibold text-ink-muted hover:bg-surface-muted hover:text-danger"
            >
              <Trash2 className="size-4" aria-hidden />
              Remove<span className="sr-only"> {line.name}</span>
            </button>
          </form>
        </div>
      </div>
    </li>
  )
}

function PromoForm({ priced }: { priced: PricedBasket }) {
  const { promo } = priced
  if (promo.status === 'applied') {
    return (
      <div className="flex items-center gap-3 rounded-md bg-ok-tint p-3 text-small">
        <Tag className="size-4 shrink-0 text-ok" aria-hidden />
        <div className="flex flex-1 flex-col">
          <span className="font-bold text-ok">{promo.code}</span>
          <span className="text-ink">{promo.description}</span>
        </div>
        <form action={removePromo}>
          <button
            type="submit"
            className="grid size-control place-items-center rounded-md text-ink-muted hover:bg-surface"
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
        <Input
          id="code"
          name="code"
          defaultValue={promo.status === 'rejected' ? promo.code : ''}
          autoCapitalize="characters"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'code-error' : undefined}
          className="flex-1 uppercase"
        />
        <Button type="submit" variant="secondary">
          Apply
        </Button>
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
    <dl className="flex flex-col gap-2 border-t border-line pt-4 text-ink">
      <div className={row}>
        <dt>Items ({priced.itemCount})</dt>
        <dd className="tabular-nums">{formatUsd(priced.subtotalCents)}</dd>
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
          <dd className="tabular-nums">{formatUsd(priced.taxCents)}</dd>
        </div>
      )}
      <div className={row}>
        <dt>
          Delivery
          {priced.taxCents > 0 && <span className="text-ink-muted"> (no GCT)</span>}
        </dt>
        <dd className="tabular-nums">
          {priced.deliveryCents === null ? (
            <span className="text-ink-muted">
              {priced.needsArea ? 'Choose a community' : 'Choose a parish'}
            </span>
          ) : (
            formatUsd(priced.deliveryCents)
          )}
        </dd>
      </div>
      <div className={`${row} items-baseline border-t border-line pt-3`}>
        <dt className="text-h3">Total</dt>
        <dd className="text-right leading-tight">
          <span className="block text-h2 tabular-nums">{formatUsd(priced.totalCents)}</span>
          <span className="block text-small text-ink-muted tabular-nums">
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
      <Button size={compact ? 'md' : 'lg'} disabled block className={className}>
        {blocker}
      </Button>
    )
  }
  return (
    <ButtonLink href="/checkout" size={compact ? 'md' : 'lg'} block className={className}>
      Go to checkout
    </ButtonLink>
  )
}

function BasketSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_24rem]" aria-hidden>
      <Skeleton className="h-80" />
      <Skeleton className="h-96" />
    </div>
  )
}
