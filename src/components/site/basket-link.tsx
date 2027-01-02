import { ShoppingBasket } from 'lucide-react'
import Link from 'next/link'
import { readBasket } from '@/lib/basket/cookie'
import { countItems } from '@/lib/basket/state'
import { cn } from '@/lib/cn'

/**
 * The header basket (home v4, docs/home-v4/PLAN.md Phase 3): a quiet 44px button, ink on white,
 * that only turns solid crimson, with a white count badge, once something is in it, so an empty
 * basket never outshouts the search field.
 */
function BasketButton({ count, className }: { count: number | null; className?: string }) {
  const filled = (count ?? 0) > 0
  return (
    <Link
      href="/basket"
      className={cn(
        'relative flex min-h-control items-center gap-2 rounded-md px-3 text-small font-semibold transition-colors duration-150 active:scale-98',
        filled
          ? 'btn-slide bg-crimson text-on-dark [--slide:var(--color-crimson-deep)]'
          : 'text-ink hover:bg-surface-muted hover:text-crimson',
        className,
      )}
    >
      <ShoppingBasket className="size-icon" aria-hidden />
      <span className="sr-only xl:not-sr-only">Basket</span>
      {filled && (
        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-surface px-1.5 text-xs leading-none font-semibold text-crimson-deep tabular-nums">
          {count}
        </span>
      )}
      {count !== null && (
        <span className="sr-only">, {count === 1 ? '1 item' : `${count} items`}</span>
      )}
    </Link>
  )
}

/** Reads the basket cookie, so it streams in after the static header. */
export async function BasketLink({ className }: { className?: string } = {}) {
  return <BasketButton count={countItems(await readBasket())} className={className} />
}

export function BasketLinkFallback({ className }: { className?: string } = {}) {
  return <BasketButton count={null} className={className} />
}
