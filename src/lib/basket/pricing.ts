import { formatUsd } from '@/lib/format'
import type { Basket, DeliveryArea, DeliveryZone, Product, PromoCode, Store } from '@/lib/types'
import type { BasketLine, BasketState } from './state'

export interface PricedLine extends BasketLine {
  name: string
  detail: string
  href: string
  categoryId: string | null
  imagePath: string | null
  unitCents: number
  totalCents: number
  /** False when the item is out of stock or hidden; it isn't charged and must be removed. */
  available: boolean
  /** The store our shopper buys it at. Null for a ready-made basket with no items. */
  store: Store | null
}

export type PromoResult =
  | { status: 'none' }
  | { status: 'applied'; code: string; description: string; discountCents: number }
  | { status: 'rejected'; code: string; reason: string }

export interface PricedBasket {
  lines: PricedLine[]
  itemCount: number
  subtotalCents: number
  promo: PromoResult
  discountCents: number
  /** GCT on the items after any promo discount; never on delivery. */
  taxCents: number
  taxPercent: number
  /** The stores the items come from. An order is bought at one store only. */
  stores: Store[]
  zone: DeliveryZone | null
  /** The chosen community, when the parish is charged per community. */
  area: DeliveryArea | null
  /** True when the parish is charged per community and none is chosen yet. */
  needsArea: boolean
  /** Null until a parish (and, where needed, a community) is chosen. */
  deliveryCents: number | null
  totalCents: number
  /** How much more the sender must add to reach the parish minimum; 0 when met. */
  shortOfMinimumCents: number
  hasUnavailable: boolean
  canCheckout: boolean
}

export interface Catalogue {
  products: Product[]
  baskets: Basket[]
  zones: DeliveryZone[]
  promos: PromoCode[]
  /** Turns community fees, set in J$, into US dollars. */
  jmdPerUsd: number
  /** Jamaica's GCT on goods, in percent (15). Not charged on delivery. */
  taxPercent: number
}

/**
 * GCT on the items, after any promo discount, in US cents. The checkout database function works
 * it out the same way (rounded to the nearest cent), so the two always agree.
 */
export function itemsTaxCents(netItemsCents: number, taxPercent: number): number {
  if (netItemsCents <= 0 || taxPercent <= 0) return 0
  return Math.round((netItemsCents * taxPercent) / 100)
}

/** The one store a ready-made basket is bought at: the store of its products. */
export function basketStore(basket: Basket, products: Product[]): Store | null {
  const first = products.find((p) => p.id === basket.items[0]?.productId)
  return first?.store ?? null
}

/**
 * A community's J$ fee in US cents at today's rate. The checkout database function works it
 * out the same way, so the two always agree.
 */
export function areaFeeCents(feeJmd: number, jmdPerUsd: number): number {
  return Math.round((feeJmd * 100) / jmdPerUsd)
}

export const activeAreas = (zone: DeliveryZone) => zone.areas.filter((a) => a.active)

function priceLine(line: BasketLine, catalogue: Catalogue): PricedLine | null {
  if (line.kind === 'product') {
    const p = catalogue.products.find((x) => x.id === line.id)
    if (!p) return null
    const available = p.status === 'visible'
    return {
      ...line,
      name: p.name,
      detail: p.size,
      href: `/product/${p.slug}`,
      categoryId: p.categoryId,
      imagePath: p.imagePath,
      unitCents: p.priceCents,
      totalCents: available ? p.priceCents * line.quantity : 0,
      available,
      store: p.store,
    }
  }
  const b = catalogue.baskets.find((x) => x.id === line.id)
  if (!b) return null
  const byId = new Map(catalogue.products.map((p) => [p.id, p]))
  // A ready-made basket can only be bought when every item in it can be bought.
  const available = b.items.every((i) => byId.get(i.productId)?.status === 'visible')
  return {
    ...line,
    name: b.name,
    detail: `${b.items.reduce((n, i) => n + i.quantity, 0)} items, ready-made basket`,
    href: `/baskets/${b.slug}`,
    categoryId: null,
    imagePath: b.imagePath,
    unitCents: b.priceCents,
    totalCents: available ? b.priceCents * line.quantity : 0,
    available,
    store: basketStore(b, catalogue.products),
  }
}

export function checkPromo(
  code: string | null,
  subtotalCents: number,
  promos: PromoCode[],
  now: Date,
): PromoResult {
  if (!code) return { status: 'none' }
  const promo = promos.find((p) => p.code === code.trim().toUpperCase())
  const reject = (reason: string): PromoResult => ({ status: 'rejected', code, reason })
  if (!promo || !promo.active) return reject('We don’t recognise that code.')
  if (promo.startsAt && now < new Date(promo.startsAt)) return reject('That code isn’t open yet.')
  if (promo.endsAt && now >= new Date(promo.endsAt)) return reject('That code has ended.')
  if (subtotalCents < promo.minOrderCents) {
    return reject(`This code needs ${formatUsd(promo.minOrderCents)} or more of shopping.`)
  }
  const raw =
    promo.percentOff !== null
      ? Math.round((subtotalCents * promo.percentOff) / 100)
      : (promo.amountOffCents ?? 0)
  return {
    status: 'applied',
    code: promo.code,
    description: promo.description,
    discountCents: Math.min(raw, subtotalCents),
  }
}

/**
 * Prices a basket from the live catalogue. The same function runs on the basket page and again
 * at checkout, so what the sender sees is what they pay. Promo codes come off the goods, not
 * the delivery fee; GCT is charged on the goods after the discount, never on delivery. Every
 * item must come from one store: a second store is a separate order.
 */
export function priceBasket(
  state: BasketState,
  catalogue: Catalogue,
  now: Date = new Date(),
): PricedBasket {
  const lines = state.lines
    .map((l) => priceLine(l, catalogue))
    .filter((l): l is PricedLine => l !== null)
  const subtotalCents = lines.reduce((sum, l) => sum + l.totalCents, 0)
  const promo = checkPromo(state.promoCode, subtotalCents, catalogue.promos, now)
  const discountCents = promo.status === 'applied' ? promo.discountCents : 0
  const zone = catalogue.zones.find((z) => z.id === state.zoneId && z.active) ?? null
  const areas = zone ? activeAreas(zone) : []
  const area = areas.find((a) => a.id === state.areaId) ?? null
  const needsArea = areas.length > 0 && !area
  const feeCents = area ? areaFeeCents(area.feeJmd, catalogue.jmdPerUsd) : zone?.feeCents
  const deliveryCents = zone && !needsArea && lines.length ? (feeCents ?? null) : null
  const shortOfMinimumCents = zone ? Math.max(0, zone.minOrderCents - subtotalCents) : 0
  const hasUnavailable = lines.some((l) => !l.available)
  const taxPercent = catalogue.taxPercent
  const taxCents = itemsTaxCents(subtotalCents - discountCents, taxPercent)
  const stores = [...new Set(lines.flatMap((l) => (l.store ? [l.store] : [])))]

  return {
    lines,
    itemCount: lines.reduce((n, l) => n + (l.available ? l.quantity : 0), 0),
    subtotalCents,
    promo,
    discountCents,
    taxCents,
    taxPercent,
    stores,
    zone,
    area,
    needsArea,
    deliveryCents,
    totalCents: subtotalCents - discountCents + taxCents + (deliveryCents ?? 0),
    shortOfMinimumCents,
    hasUnavailable,
    canCheckout:
      subtotalCents > 0 &&
      zone !== null &&
      !needsArea &&
      shortOfMinimumCents === 0 &&
      !hasUnavailable &&
      stores.length <= 1,
  }
}
