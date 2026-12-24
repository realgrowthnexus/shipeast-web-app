import { describe, expect, it } from 'vitest'
import { aisles, baskets, categories, products, zones } from '.'

describe('demo data', () => {
  it('has unique product slugs in known categories', () => {
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length)
    const categoryIds = new Set(categories.map((c) => c.id))
    for (const p of products) expect(categoryIds.has(p.categoryId)).toBe(true)
  })

  it('gives every product an aisle in its own department', () => {
    for (const p of products) {
      const aisle = aisles.find((a) => a.id === p.aisleId)
      expect(aisle?.categoryId, p.name).toBe(p.categoryId)
    }
  })

  it('keeps aisle slugs unique per department', () => {
    const keys = aisles.map((a) => `${a.categoryId}/${a.slug}`)
    expect(new Set(keys).size).toBe(keys.length)
    const priceSmart = new Set(categories.filter((c) => c.store === 'pricesmart').map((c) => c.id))
    expect(aisles.filter((a) => priceSmart.has(a.categoryId))).toHaveLength(19)
  })

  it('keeps each product in a department of its own store', () => {
    const storeOf = new Map(categories.map((c) => [c.id, c.store]))
    for (const p of products) expect(storeOf.get(p.categoryId), p.name).toBe(p.store)
    expect(products.filter((p) => p.store === 'gibbo').length).toBeGreaterThan(5000)
  })

  it('prices baskets below the sum of their items', () => {
    for (const basket of baskets) {
      const separate = basket.items.reduce((sum, item) => {
        const product = products.find((p) => p.id === item.productId)!
        return sum + product.priceCents * item.quantity
      }, 0)
      expect(basket.priceCents).toBeLessThan(separate)
    }
  })

  it('launches with St. Thomas and Kingston only', () => {
    expect(zones.filter((z) => z.active).map((z) => z.parish)).toEqual(['St. Thomas', 'Kingston'])
    expect(zones).toHaveLength(14)
  })
})
