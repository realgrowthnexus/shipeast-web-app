import type { Store } from '@/lib/types'

/**
 * The stores ShipEast shops at. Each department and product belongs to one, so a sender (and
 * Derion) can see where every item is bought. Store pages live at `/shop/<slug>`.
 */
export const STORES: Record<
  Store,
  { slug: Store; name: string; short: string; place: string; description: string }
> = {
  pricesmart: {
    slug: 'pricesmart',
    name: 'PriceSmart',
    short: 'PriceSmart',
    place: 'PriceSmart, Kingston',
    description: 'Big packs and family sizes, bought at PriceSmart in Kingston.',
  },
  gibbo: {
    slug: 'gibbo',
    name: 'Gibbo Trading',
    short: 'Gibbo',
    place: 'Gibbo Trading, Windward Road, Kingston',
    description:
      'Everyday groceries, drinks and household goods, bought at Gibbo Trading on Windward Road.',
  },
}

export const STORE_ORDER: Store[] = ['pricesmart', 'gibbo']

export const isStore = (slug: string): slug is Store => slug in STORES

export const storePath = (store: Store) => `/shop/${store}`
