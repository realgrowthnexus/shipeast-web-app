import { usdCentsToJmd } from '@/lib/format'
import type { Basket, DeliveryZone, Faq, Product } from '@/lib/types'

/**
 * Pure helpers for the home page: everything it derives from the loaders, kept out of the
 * components so it can be tested without rendering.
 */

/** How each delivery speed reads on a zone row or pill. */
export const SPEED_LABEL: Record<DeliveryZone['speed'], string> = {
  same_day: 'Same day',
  next_day: 'Next day',
  scheduled: 'Scheduled',
}

/** `["St. Thomas"]` → `St. Thomas`; two → `A and B`; more → `A, B and C`. Empty → `''`. */
export function joinParishes(parishes: string[]): string {
  if (parishes.length <= 1) return parishes[0] ?? ''
  return `${parishes.slice(0, -1).join(', ')} and ${parishes.at(-1)}`
}

/** The earliest same-day cut-off across the active zones (`HH:MM`), or null with no zones. */
export function earliestCutoff(zones: Pick<DeliveryZone, 'cutoffTime'>[]): string | null {
  if (!zones.length) return null
  // Pad `9:00` to `09:00` so a plain string compare orders the times.
  const pad = (t: string) => t.padStart(5, '0')
  return zones.map((z) => z.cutoffTime).reduce((a, b) => (pad(b) < pad(a) ? b : a))
}

export interface ReceiptLine {
  qty: number
  name: string
  /** Whole Jamaican dollars at the admin-set rate. */
  jmd: number
}

export interface Receipt {
  basketName: string
  lines: ReceiptLine[]
  /** Items beyond the lines shown. */
  more: number
  /** Sum of every line, shown or not, in whole Jamaican dollars. */
  totalJmd: number
}

/** How many lines the drawn receipt shows before "and N more items". */
export const RECEIPT_MAX_LINES = 7

/**
 * The example till receipt in the hero: a real basket's items, priced in J$ at the live rate.
 * Items whose product is missing (hidden or deleted) are left off. Returns null when nothing is
 * left to print.
 */
export function buildReceipt(
  basket: Pick<Basket, 'name' | 'items'>,
  products: Pick<Product, 'id' | 'name' | 'priceCents'>[],
  jmdPerUsd: number,
  max = RECEIPT_MAX_LINES,
): Receipt | null {
  const byId = new Map(products.map((p) => [p.id, p]))
  const all = basket.items.flatMap((item) => {
    const product = byId.get(item.productId)
    if (!product || item.quantity < 1) return []
    return [
      {
        qty: item.quantity,
        name: product.name,
        jmd: usdCentsToJmd(product.priceCents * item.quantity, jmdPerUsd),
      },
    ]
  })
  if (!all.length) return null
  return {
    basketName: basket.name,
    lines: all.slice(0, max),
    more: Math.max(0, all.length - max),
    totalJmd: all.reduce((sum, l) => sum + l.jmd, 0),
  }
}

/** The questions the home page answers first, in this order. */
export const HOME_FAQ_IDS = ['faq-1', 'faq-8', 'faq-9', 'faq-6', 'faq-4']

/** The five home questions: the preferred ids in order, then the lowest `sort` to fill gaps. */
export function pickHomeFaqs(faqs: Faq[], ids = HOME_FAQ_IDS, count = 5): Faq[] {
  const picked = ids.flatMap((id) => faqs.filter((f) => f.id === id))
  const rest = [...faqs].sort((a, b) => a.sort - b.sort).filter((f) => !picked.includes(f))
  return [...picked, ...rest].slice(0, count)
}

/** What each occasion is for, as a phrase: "the weekly shop", "a new baby". */
export const occasionPhrases: Record<Basket['occasion'], string> = {
  everyday: 'the weekly shop',
  baby: 'a new baby',
  christmas: 'Christmas',
  pharmacy: 'the medicine cabinet',
  school: 'back to school',
}

/** The baskets lead, built from the occasions actually featured. */
export function basketsLead(occasions: Basket['occasion'][]): string {
  const phrases = [...new Set(occasions)].map((o) => occasionPhrases[o])
  if (!phrases.length) return 'Put together for the usual needs. Add one in a tap.'
  return `Put together for the usual needs: ${phrases.join(', ')}. Add one in a tap.`
}

/** How many products the home shelf shows. */
export const SHELF_SIZE = 5

/**
 * The home shelf: products we can sell today that have a real photo, featured ones first, in
 * catalogue order otherwise. Out-of-stock and hidden products never appear.
 */
export function pickShelf<P extends Pick<Product, 'status' | 'featured'>>(
  products: P[],
  hasPhoto: (p: P) => boolean,
  count = SHELF_SIZE,
): P[] {
  const sellable = products.filter((p) => p.status === 'visible' && hasPhoto(p))
  return [...sellable.filter((p) => p.featured), ...sellable.filter((p) => !p.featured)].slice(
    0,
    count,
  )
}

/**
 * The baskets the home page shows: the featured ones we can buy today, topped up with other
 * buyable baskets in their order, never more than `size`. An unavailable basket never shows.
 */
export function pickFeaturedBaskets<T extends { basket: { id: string; featured: boolean } }>(
  all: T[],
  unavailableIds: ReadonlySet<string>,
  size = 3,
): T[] {
  const buyable = all.filter((b) => !unavailableIds.has(b.basket.id))
  return [
    ...buyable.filter((b) => b.basket.featured),
    ...buyable.filter((b) => !b.basket.featured),
  ].slice(0, size)
}

/**
 * The home page's department tiles (home v4): the curated ones in their order, as long as they
 * are in the shop and hold something; any gap is filled from the rest, never more than `size`.
 */
export function pickHomeDepartments<C extends { slug: string; count: number }>(
  categories: C[],
  wanted: readonly string[],
  size = 12,
): C[] {
  const live = categories.filter((c) => c.count > 0)
  const bySlug = new Map(live.map((c) => [c.slug, c]))
  const picked = wanted.flatMap((slug) => bySlug.get(slug) ?? [])
  const rest = live.filter((c) => !picked.includes(c))
  return [...picked, ...rest].slice(0, size)
}

/**
 * The favourites rail (home v4): the curated products that are on sale today, in their order,
 * topped up from `fallback` (without repeats) to at least `min`, never more than `max`.
 */
export function pickFavourites<P extends { id: string; slug: string; status: string }>(
  products: P[],
  slugs: readonly string[],
  fallback: P[],
  min = 6,
  max = 12,
): P[] {
  const bySlug = new Map(products.map((p) => [p.slug, p]))
  const picked = slugs.flatMap((s) => {
    const p = bySlug.get(s)
    return p && p.status === 'visible' ? [p] : []
  })
  const ids = new Set(picked.map((p) => p.id))
  const topUp = fallback.filter((p) => !ids.has(p.id)).slice(0, Math.max(0, min - picked.length))
  return [...picked, ...topUp].slice(0, max)
}
