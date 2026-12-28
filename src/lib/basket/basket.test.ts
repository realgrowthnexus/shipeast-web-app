import { describe, expect, it } from 'vitest'
import * as demo from '@/lib/demo'
import {
  areaFeeCents,
  basketStore,
  checkPromo,
  itemsTaxCents,
  priceBasket,
  type Catalogue,
} from './pricing'
import {
  addLine,
  countItems,
  emptyBasket,
  MAX_LINES,
  MAX_QUANTITY,
  removeLine,
  setProductQuantity,
  setQuantity,
  type BasketState,
} from './state'
import { decodeBasket, encodeBasket } from './token'

const catalogue: Catalogue = {
  products: demo.products,
  baskets: demo.baskets,
  zones: demo.zones,
  promos: demo.promos,
  jmdPerUsd: 160,
  // The older tests check totals without tax; GCT has its own tests below.
  taxPercent: 0,
}
const rice = demo.products.find((p) => p.slug === 'long-grain-rice-10lb')!
const coffee = demo.products.find((p) => p.slug === 'ground-coffee-24oz')!
// Kingston has one flat fee; St. Thomas is charged by community.
const kingston = demo.zones.find((z) => z.parish === 'Kingston')!
const stThomas = demo.zones.find((z) => z.parish === 'St. Thomas')!
const bath = stThomas.areas.find((a) => a.name === 'Bath')!
const morantBay = stThomas.areas.find((a) => a.name === 'Morant Bay')!
const portland = demo.zones.find((z) => z.parish === 'Portland')!
const now = new Date('2026-10-25T15:00:00Z')

const withRice = (quantity: number, extra: Partial<BasketState> = {}): BasketState => ({
  ...emptyBasket,
  lines: [{ kind: 'product', id: rice.id, quantity }],
  ...extra,
})

describe('basket lines', () => {
  it('merges the same item and caps the quantity', () => {
    let s = addLine(emptyBasket, { kind: 'product', id: rice.id, quantity: 2 })
    s = addLine(s, { kind: 'product', id: rice.id, quantity: 3 })
    expect(s.lines).toEqual([{ kind: 'product', id: rice.id, quantity: 5 }])
    s = addLine(s, { kind: 'product', id: rice.id, quantity: 99 })
    expect(s.lines[0].quantity).toBe(MAX_QUANTITY)
  })

  it('keeps a product and a basket with the same id apart', () => {
    let s = addLine(emptyBasket, { kind: 'product', id: 'x', quantity: 1 })
    s = addLine(s, { kind: 'basket', id: 'x', quantity: 1 })
    expect(s.lines).toHaveLength(2)
    expect(countItems(s)).toBe(2)
  })

  it('removes a line when the quantity goes to zero', () => {
    const s = setQuantity(withRice(3), { kind: 'product', id: rice.id }, 0)
    expect(s.lines).toEqual([])
    expect(removeLine(withRice(1), { kind: 'product', id: rice.id }).lines).toEqual([])
  })

  it('stops adding new lines at the limit', () => {
    let s = emptyBasket
    for (let i = 0; i < MAX_LINES + 5; i++)
      s = addLine(s, { kind: 'product', id: `p${i}`, quantity: 1 })
    expect(s.lines).toHaveLength(MAX_LINES)
  })
})

describe('basket cookie', () => {
  const secret = 'x'.repeat(32)

  it('round-trips', () => {
    const s = withRice(2, { zoneId: kingston.id, promoCode: 'FAMILY10' })
    expect(decodeBasket(encodeBasket(s, secret), secret)).toEqual(s)
  })

  it('throws away a tampered or foreign cookie', () => {
    const token = encodeBasket(withRice(2), secret)
    const forged = Buffer.from(JSON.stringify(withRice(20))).toString('base64url')
    expect(decodeBasket(`${forged}.${token.split('.')[1]}`, secret)).toEqual(emptyBasket)
    expect(decodeBasket(token, 'y'.repeat(32))).toEqual(emptyBasket)
    expect(decodeBasket('garbage', secret)).toEqual(emptyBasket)
    expect(decodeBasket(undefined, secret)).toEqual(emptyBasket)
  })
})

describe('pricing', () => {
  it('adds goods and the parish delivery fee', () => {
    const p = priceBasket(withRice(2, { zoneId: kingston.id }), catalogue, now)
    expect(p.subtotalCents).toBe(rice.priceCents * 2)
    expect(p.deliveryCents).toBe(kingston.feeCents)
    expect(p.totalCents).toBe(rice.priceCents * 2 + kingston.feeCents)
    expect(p.canCheckout).toBe(true)
  })

  it('charges a St. Thomas community its own fee, converted from J$', () => {
    const none = priceBasket(withRice(4, { zoneId: stThomas.id }), catalogue, now)
    expect(none.needsArea).toBe(true)
    expect(none.deliveryCents).toBeNull()
    expect(none.canCheckout).toBe(false)

    const near = priceBasket(
      withRice(4, { zoneId: stThomas.id, areaId: morantBay.id }),
      catalogue,
      now,
    )
    expect(near.area?.name).toBe('Morant Bay')
    expect(near.deliveryCents).toBe(625) // J$1,000 at J$160
    expect(near.canCheckout).toBe(true)

    const far = priceBasket(withRice(4, { zoneId: stThomas.id, areaId: bath.id }), catalogue, now)
    expect(far.deliveryCents).toBe(1875) // J$3,000
    expect(far.totalCents).toBe(far.subtotalCents + 1875)
  })

  it('ignores a community from another parish', () => {
    const p = priceBasket(withRice(4, { zoneId: kingston.id, areaId: bath.id }), catalogue, now)
    expect(p.area).toBeNull()
    expect(p.deliveryCents).toBe(kingston.feeCents)
  })

  it('rounds community fees to the cent', () => {
    expect(areaFeeCents(1100, 157)).toBe(701)
    expect(areaFeeCents(2300, 160)).toBe(1438)
  })

  it('needs an active parish before checkout', () => {
    expect(priceBasket(withRice(2), catalogue, now).canCheckout).toBe(false)
    const closed = priceBasket(withRice(2, { zoneId: portland.id }), catalogue, now)
    expect(closed.zone).toBeNull()
    expect(closed.canCheckout).toBe(false)
  })

  it('reports how far below the parish minimum the basket is', () => {
    const p = priceBasket(withRice(1, { zoneId: kingston.id }), catalogue, now)
    expect(p.shortOfMinimumCents).toBe(kingston.minOrderCents - rice.priceCents)
    expect(p.canCheckout).toBe(false)
  })

  it('does not charge out-of-stock items and blocks checkout until removed', () => {
    const s: BasketState = {
      ...withRice(2, { zoneId: kingston.id }),
      lines: [...withRice(2).lines, { kind: 'product', id: coffee.id, quantity: 1 }],
    }
    const p = priceBasket(s, catalogue, now)
    expect(p.subtotalCents).toBe(rice.priceCents * 2)
    expect(p.hasUnavailable).toBe(true)
    expect(p.canCheckout).toBe(false)
  })

  it('marks a ready-made basket unavailable when one of its items is out', () => {
    const hamper = demo.baskets.find((b) => b.slug === 'christmas-hamper')!
    const p = priceBasket(
      { ...emptyBasket, lines: [{ kind: 'basket', id: hamper.id, quantity: 1 }] },
      catalogue,
      now,
    )
    expect(p.lines[0].available).toBe(false)
  })

  it('drops lines for items that no longer exist', () => {
    const s: BasketState = { ...emptyBasket, lines: [{ kind: 'product', id: 'gone', quantity: 1 }] }
    expect(priceBasket(s, catalogue, now).lines).toEqual([])
  })

  it('takes promo discounts off the goods only', () => {
    const p = priceBasket(
      withRice(4, { zoneId: kingston.id, promoCode: 'family10' }),
      catalogue,
      now,
    )
    expect(p.discountCents).toBe(Math.round(rice.priceCents * 4 * 0.1))
    expect(p.totalCents).toBe(p.subtotalCents - p.discountCents + kingston.feeCents)
  })
})

describe('GCT (Derion, December 2026: 15% on the items, not on delivery)', () => {
  const taxed: Catalogue = { ...catalogue, taxPercent: 15 }

  it('adds 15% of the items to the total, and none on delivery', () => {
    const p = priceBasket(withRice(2, { zoneId: kingston.id }), taxed, now)
    expect(p.taxCents).toBe(Math.round(rice.priceCents * 2 * 0.15))
    expect(p.totalCents).toBe(p.subtotalCents + p.taxCents + kingston.feeCents)
  })

  it('charges GCT on the items after the promo discount', () => {
    const p = priceBasket(withRice(4, { zoneId: kingston.id, promoCode: 'family10' }), taxed, now)
    expect(p.taxCents).toBe(itemsTaxCents(p.subtotalCents - p.discountCents, 15))
    expect(p.totalCents).toBe(p.subtotalCents - p.discountCents + p.taxCents + kingston.feeCents)
  })

  it('rounds to the cent and never goes below zero', () => {
    expect(itemsTaxCents(5315, 15)).toBe(797)
    expect(itemsTaxCents(1, 15)).toBe(0)
    expect(itemsTaxCents(0, 15)).toBe(0)
    expect(itemsTaxCents(1000, 0)).toBe(0)
  })
})

describe('one store per order', () => {
  const gibboCoffee = { ...coffee, id: 'gibbo-coffee', store: 'gibbo' as const }
  const twoStores: Catalogue = { ...catalogue, products: [...catalogue.products, gibboCoffee] }

  it('names the store of a one-store basket', () => {
    const p = priceBasket(withRice(1, { zoneId: kingston.id }), twoStores, now)
    expect(p.stores).toEqual([rice.store])
  })

  it('blocks checkout when the basket mixes two stores', () => {
    const state: BasketState = {
      ...withRice(1, { zoneId: kingston.id }),
      lines: [
        { kind: 'product', id: rice.id, quantity: 1 },
        { kind: 'product', id: gibboCoffee.id, quantity: 1 },
      ],
    }
    const p = priceBasket(state, twoStores, now)
    expect(p.stores.sort()).toEqual(['gibbo', 'pricesmart'])
    expect(p.canCheckout).toBe(false)
  })

  it('takes a ready-made basket’s store from its products', () => {
    const b = demo.baskets[0]
    expect(basketStore(b, demo.products)).toBe(
      demo.products.find((x) => x.id === b.items[0].productId)?.store,
    )
  })
})

describe('promo codes', () => {
  it('rejects unknown, ended and below-minimum codes with a reason', () => {
    expect(checkPromo('NOPE', 10000, demo.promos, now)).toMatchObject({ status: 'rejected' })
    expect(checkPromo('SUMMER25', 10000, demo.promos, now)).toMatchObject({
      status: 'rejected',
      reason: 'That code has ended.',
    })
    expect(checkPromo('WELCOME5', 3999, demo.promos, now)).toMatchObject({
      status: 'rejected',
      reason: 'This code needs USD$40 or more of shopping.',
    })
  })

  it('never discounts more than the goods cost', () => {
    const promos = [{ ...demo.promos[0], minOrderCents: 0, amountOffCents: 5000 }]
    expect(checkPromo('WELCOME5', 1200, promos, now)).toMatchObject({ discountCents: 1200 })
  })
})

describe('the shop stepper (setProductQuantity)', () => {
  const ok = (r: ReturnType<typeof setProductQuantity>) => {
    if (!r.ok) throw new Error(r.message)
    return r
  }

  it('adds a new line, raises it, lowers it and removes it at 0', () => {
    const one = ok(setProductQuantity(emptyBasket, rice, 1))
    expect(one.state.lines).toEqual([{ kind: 'product', id: rice.id, quantity: 1 }])
    const two = ok(setProductQuantity(one.state, rice, 2))
    expect(two.quantity).toBe(2)
    expect(countItems(two.state)).toBe(2)
    const none = ok(setProductQuantity(two.state, rice, 0))
    expect(none.state.lines).toEqual([])
  })

  it('uses absolute targets, so the same tap twice does not double-count', () => {
    const a = ok(setProductQuantity(withRice(1), rice, 2))
    const b = ok(setProductQuantity(a.state, rice, 2))
    expect(b.quantity).toBe(2)
  })

  it('holds the quantity at MAX_QUANTITY', () => {
    expect(ok(setProductQuantity(emptyBasket, rice, 99)).quantity).toBe(MAX_QUANTITY)
  })

  it('refuses to raise an out-of-stock item but lets it be lowered or removed', () => {
    const r = setProductQuantity(emptyBasket, coffee, 1)
    expect(r.ok).toBe(false)
    const inBasket: BasketState = {
      ...emptyBasket,
      lines: [{ kind: 'product', id: coffee.id, quantity: 2 }],
    }
    expect(setProductQuantity(inBasket, coffee, 3).ok).toBe(false)
    expect(ok(setProductQuantity(inBasket, coffee, 1)).quantity).toBe(1)
    expect(ok(setProductQuantity(inBasket, coffee, 0)).state.lines).toEqual([])
  })

  it('refuses an unknown product', () => {
    expect(setProductQuantity(withRice(1), undefined, 1).ok).toBe(false)
  })

  it('says when the basket is full', () => {
    const full: BasketState = {
      ...emptyBasket,
      lines: Array.from({ length: MAX_LINES }, (_, i) => ({
        kind: 'product' as const,
        id: `x-${i}`,
        quantity: 1,
      })),
    }
    expect(setProductQuantity(full, rice, 1).ok).toBe(false)
  })
})
