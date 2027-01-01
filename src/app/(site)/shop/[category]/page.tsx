import type { Metadata } from 'next'
import { fitDescription, pageMetadata } from '@/lib/seo'
import { notFound } from 'next/navigation'
import { TrustStrip } from '@/components/sections/trust-strip'
import { ShopListing } from '@/components/shop/listing/shop-listing'
import { getCategory } from '@/lib/data/catalogue'
import { getCategories } from '@/lib/data/site'
import { atLeastOne } from '@/lib/static-params'
import { isStore, STORE_ORDER, STORES } from '@/lib/stores'

export async function generateStaticParams() {
  return atLeastOne('category', [...STORE_ORDER, ...(await getCategories()).map((c) => c.slug)])
}

export async function generateMetadata({
  params,
}: PageProps<'/shop/[category]'>): Promise<Metadata> {
  const slug = (await params).category
  if (isStore(slug))
    return pageMetadata({
      title: `${STORES[slug].name} Groceries Delivered in Jamaica`,
      path: `/shop/${slug}`,
      description: fitDescription(
        `${STORES[slug].description} Pay in US dollars; we deliver to your family in St. Thomas and Kingston with receipt and door photos.`,
      ),
    })
  const category = await getCategory(slug)
  if (!category) return {}
  return pageMetadata({
    title: `${category.name} Delivered to Family in Jamaica`,
    path: `/shop/${category.slug}`,
    description: fitDescription(
      `${category.description} Bought in Jamaica by ShipEast and delivered in St. Thomas and Kingston. Pay in US dollars.`,
    ),
  })
}

/**
 * One store (`/shop/pricesmart`, `/shop/gibbo`) or one department in the same listing as
 * `/shop`, the department with its aisles as a filter.
 */
export default async function CategoryPage({
  params,
  searchParams,
}: PageProps<'/shop/[category]'>) {
  const slug = (await params).category
  if (isStore(slug))
    return (
      <>
        <ShopListing scope={{ kind: 'store', store: slug }} searchParams={searchParams} />
        <TrustStrip title="Shop with confidence" />
      </>
    )
  const category = await getCategory(slug)
  if (!category) notFound()
  return (
    <>
      <ShopListing scope={{ kind: 'department', category }} searchParams={searchParams} />
      <TrustStrip title="Shop with confidence" />
    </>
  )
}
