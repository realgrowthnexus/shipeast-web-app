import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { HomeRail } from '@/components/home/rail'
import { TileBasketControl } from '@/components/pages/shop/listing/tile-basket-control'
import { ShelfCard } from '@/components/shop/shelf-card'
import { actionLink, arrow } from '@/components/ui/kit'
import { PageSection } from '@/components/ui/page-section'
import type { Product } from '@/lib/types'
import { unitPriceLabel } from '@/lib/unit-price'

/**
 * "More from the aisle" (docs/pages-v4/PLAN-A-shop.md §4): the home's rail of shelf cards, six
 * across on wide screens, a swipe on phones, each with the basket stepper at its real quantity.
 */
export function RelatedRail({
  products,
  jmdPerUsd,
  quantities,
  title,
  href,
}: {
  products: Product[]
  jmdPerUsd: number
  /** Basket quantity by product id. */
  quantities: Record<string, number>
  title: string
  href: string
}) {
  if (!products.length) return null
  return (
    <PageSection
      id="more-from-aisle"
      title={title}
      sub="From the same shelf, at today’s prices."
      action={
        <Link href={href} className={actionLink}>
          See all
          <ArrowRight className={arrow} aria-hidden />
        </Link>
      }
    >
      <HomeRail label={title}>
        {products.map((p) => (
          <div key={p.id} className="w-[44%] sm:w-[30%] md:w-[23%] lg:w-[calc((100%-5*1rem)/6)]">
            <ShelfCard
              product={p}
              jmdPerUsd={jmdPerUsd}
              showStore={false}
              unitPrice={unitPriceLabel(p.size, p.priceCents)}
              sizes="(min-width: 1024px) 200px, 44vw"
              placeholder="icon"
              action={
                <TileBasketControl
                  productId={p.id}
                  name={p.name}
                  quantity={quantities[p.id] ?? 0}
                  inStock={p.status === 'visible'}
                />
              }
            />
          </div>
        ))}
      </HomeRail>
    </PageSection>
  )
}
