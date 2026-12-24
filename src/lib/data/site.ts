import 'server-only'
import { activeAreas, areaFeeCents } from '@/lib/basket/pricing'
import { STORE_ORDER, STORES } from '@/lib/stores'
import type { Basket, Category, DeliveryZone, Faq, Product, SiteSettings } from '@/lib/types'
import { loadCatalogue, loadFaqs, loadSettings, loadZones } from './source'

/** Read-only data for the public site. Loading and caching live in `./source`. */

export async function getSettings(): Promise<SiteSettings> {
  return loadSettings()
}

/**
 * Parishes, with each community-charged parish's fee shown as the range of its community fees
 * at today's rate, so every page quotes what the basket will charge.
 */
export async function getZones(): Promise<DeliveryZone[]> {
  const [zones, settings] = await Promise.all([loadZones(), loadSettings()])
  return zones.map((z) => {
    const fees = activeAreas(z).map((a) => areaFeeCents(a.feeJmd, settings.jmdPerUsd))
    return fees.length ? { ...z, feeCents: Math.min(...fees), feeMaxCents: Math.max(...fees) } : z
  })
}

export async function getActiveZones(): Promise<DeliveryZone[]> {
  return (await getZones()).filter((z) => z.active)
}

export async function getFaqs(): Promise<Faq[]> {
  return loadFaqs()
}

export async function getCategories() {
  const { categories, products } = await loadCatalogue()
  return [...categories]
    .sort((a, b) => a.sort - b.sort)
    .map((c) => ({
      ...c,
      count: products.filter((p) => p.categoryId === c.id && p.status !== 'hidden').length,
    }))
}

/**
 * The two stores as department-like links (`/shop/pricesmart`, `/shop/gibbo`), with their item
 * counts, for menus and pages that list where to shop.
 */
export async function getStoreLinks(): Promise<(Category & { count: number })[]> {
  const { products } = await loadCatalogue()
  return STORE_ORDER.map((store, i) => ({
    id: `store-${store}`,
    slug: store,
    name: STORES[store].name,
    description: STORES[store].description,
    sort: i,
    store,
    count: products.filter((p) => p.store === store && p.status !== 'hidden').length,
  }))
}

/** Where to shop, for menus: the two stores, then PriceSmart's departments. */
export async function getShopLinks(): Promise<(Category & { count: number })[]> {
  const [stores, categories] = await Promise.all([getStoreLinks(), getCategories()])
  return [...stores, ...categories.filter((c) => c.store === 'pricesmart')]
}

export interface BasketSummary {
  basket: Basket
  itemCount: number
  separateCents: number
}

function summarise(basket: Basket, products: Product[]): BasketSummary {
  const byId = new Map(products.map((p) => [p.id, p]))
  return {
    basket,
    itemCount: basket.items.reduce((n, i) => n + i.quantity, 0),
    separateCents: basket.items.reduce(
      (sum, i) => sum + (byId.get(i.productId)?.priceCents ?? 0) * i.quantity,
      0,
    ),
  }
}

export async function getBaskets(filter?: { featured?: boolean; occasion?: Basket['occasion'][] }) {
  const { baskets, products } = await loadCatalogue()
  return baskets
    .filter((b) => (filter?.featured ? b.featured : true))
    .filter((b) => (filter?.occasion ? filter.occasion.includes(b.occasion) : true))
    .map((b) => summarise(b, products))
}
