import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { StoresWeShop } from '@/components/sections/stores-we-shop'
import { TrustStrip } from '@/components/sections/trust-strip'
import { ShopListing } from '@/components/shop/listing/shop-listing'

export const metadata: Metadata = pageMetadata({
  title: 'Shop Groceries Online for Family in Jamaica',
  path: '/shop',
  description:
    "Shop groceries, household, pharmacy and baby items from PriceSmart and Gibbo Trading. Pay in US dollars; we buy it in Jamaica and deliver to your family's door.",
})

/** Every product in one listing: the department band, filters and the grid. */
export default function ShopPage({ searchParams }: PageProps<'/shop'>) {
  return (
    <>
      <ShopListing scope={{ kind: 'all' }} searchParams={searchParams} />
      <StoresWeShop title="Shop one store at a time" />
      <TrustStrip title="Shop with confidence" />
    </>
  )
}
