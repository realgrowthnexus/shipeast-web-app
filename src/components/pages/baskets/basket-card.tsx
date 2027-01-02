import Link from 'next/link'
import { HomeAddButton } from '@/components/home/add-button'
import { StockPhoto } from '@/components/site/stock-photo'
import { cn } from '@/lib/cn'
import type { BasketSummary } from '@/lib/data/site'
import { formatJmd, formatUsd, usdCentsToJmd } from '@/lib/format'
import { basketPhotos } from '@/lib/stock-photos'

/**
 * One ready-made basket as the home draws it (docs/pages-v4/PLAN-A-shop.md §6): the photo with
 * its crimson price tag, the name (the card's link), the count with J$, the saving in green and
 * one soft add button. A basket with an item out today says so instead of offering the button.
 */
export function BasketCard({
  summary,
  jmdPerUsd,
  unavailable = false,
  onCrimson = false,
  eager = false,
}: {
  summary: BasketSummary
  jmdPerUsd: number
  /** An item is out of stock, so it can't be ordered today. */
  unavailable?: boolean
  /** On the crimson opening: a lifted white card. */
  onCrimson?: boolean
  eager?: boolean
}) {
  const { basket, itemCount, separateCents } = summary
  const photo = basketPhotos[basket.slug]
  const saving = separateCents - basket.priceCents
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col rounded-2xl bg-surface p-2 text-ink has-[h3_a:focus-visible]:outline-3 has-[h3_a:focus-visible]:outline-offset-2 has-[h3_a:focus-visible]:outline-signal',
        onCrimson
          ? 'shadow-lift transition-transform duration-400 ease-hover hover:-translate-y-1 motion-reduce:transition-none'
          : 'card-rise border border-line hover:border-line-hover',
      )}
    >
      <div className="relative overflow-hidden rounded-lg">
        {photo ? (
          <StockPhoto
            name={photo}
            alt=""
            zoom
            preload={eager}
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 56vw, 80vw"
            className="photo-loading aspect-[4/3] rounded-lg"
          />
        ) : (
          <div className="aspect-[4/3] rounded-lg bg-surface-muted" />
        )}
        <p className="absolute bottom-3 left-3 rounded-full bg-crimson px-3.5 py-1.5 text-small font-semibold text-on-dark tabular-nums shadow-lift">
          {formatUsd(basket.priceCents)}
        </p>
      </div>
      <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
        <h3 className="font-display text-h3 font-semibold text-ink transition-colors duration-200 group-hover:text-crimson">
          <Link
            href={`/baskets/${basket.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {basket.name}
          </Link>
        </h3>
        <p className="mt-1 text-small text-ink-muted tabular-nums">
          {itemCount} items, about {formatJmd(usdCentsToJmd(basket.priceCents, jmdPerUsd))}
        </p>
        {saving > 0 && (
          <p className="text-small font-semibold text-ok tabular-nums">Save {formatUsd(saving)}</p>
        )}
        {unavailable ? (
          <p className="mt-auto pt-4 text-small text-ink-muted">
            An item is out of stock today, so this basket can’t be ordered yet.
          </p>
        ) : (
          <HomeAddButton
            kind="basket"
            id={basket.id}
            name={basket.name}
            label="Add basket"
            variant="soft"
            className="relative z-raised mt-auto pt-4"
          />
        )}
      </div>
    </article>
  )
}
