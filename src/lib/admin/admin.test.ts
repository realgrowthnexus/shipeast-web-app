import { describe, expect, it } from 'vitest'
import { daysSince, jmdFromUsdCents, shelfJmd, usdCentsFromJmd } from '@/lib/admin/pricing'
import { pricesBatchSchema, pricingSettingsSchema, zoneSchema } from '@/lib/admin/schemas'

describe('usdCentsFromJmd', () => {
  it('converts a J$ shelf price at the rate, with no markup', () => {
    // Derion's rice: J$4,426 at J$160 = USD$27.66
    expect(usdCentsFromJmd(4426, { jmdPerUsd: 160, markupPercent: 0 })).toBe(2766)
  })

  it('adds the markup before converting', () => {
    // J$1,000 + 15% = J$1,150 → USD$7.19 at J$160
    expect(usdCentsFromJmd(1000, { jmdPerUsd: 160, markupPercent: 15 })).toBe(719)
  })

  it('follows the exchange rate', () => {
    expect(usdCentsFromJmd(1600, { jmdPerUsd: 160, markupPercent: 0 })).toBe(1000)
    expect(usdCentsFromJmd(1600, { jmdPerUsd: 155, markupPercent: 0 })).toBe(1032)
  })

  it('refuses a zero rate', () => {
    expect(() => usdCentsFromJmd(1000, { jmdPerUsd: 0, markupPercent: 0 })).toThrow()
  })
})

describe('J$ fallbacks', () => {
  it('works out a J$ price from USD when none is stored', () => {
    expect(jmdFromUsdCents(2766, 160)).toBe(4426)
    expect(shelfJmd({ priceJmd: null, priceCents: 1000 }, 160)).toBe(1600)
  })

  it('prefers the stored J$ price', () => {
    expect(shelfJmd({ priceJmd: 4426, priceCents: 1 }, 160)).toBe(4426)
  })

  it('round-trips a J$ price within J$1', () => {
    for (const jmd of [99, 850, 1450, 3899, 12_999]) {
      const cents = usdCentsFromJmd(jmd, { jmdPerUsd: 160, markupPercent: 0 })
      expect(Math.abs(jmdFromUsdCents(cents, 160) - jmd)).toBeLessThanOrEqual(1)
    }
  })
})

describe('daysSince', () => {
  it('counts whole days and never goes negative', () => {
    const now = new Date('2026-12-18T12:00:00Z')
    expect(daysSince('2026-12-18T08:00:00Z', now)).toBe(0)
    expect(daysSince('2026-12-04T12:00:00Z', now)).toBe(14)
    expect(daysSince('2026-12-20T12:00:00Z', now)).toBe(0)
  })
})

describe('admin schemas', () => {
  it('accepts a price row and coerces form numbers', () => {
    const rows = pricesBatchSchema.parse([{ id: 'p1', priceJmd: '1450', status: 'visible' }])
    expect(rows[0]).toEqual({ id: 'p1', priceJmd: 1450, status: 'visible', checked: false })
  })

  it('rejects cents, zero and nonsense in J$ prices', () => {
    expect(
      pricesBatchSchema.safeParse([{ id: 'p', priceJmd: 10.5, status: 'visible' }]).success,
    ).toBe(false)
    expect(pricesBatchSchema.safeParse([{ id: 'p', priceJmd: 0, status: 'visible' }]).success).toBe(
      false,
    )
    expect(
      pricesBatchSchema.safeParse([{ id: 'p', priceJmd: 'abc', status: 'visible' }]).success,
    ).toBe(false)
    expect(
      pricesBatchSchema.safeParse([{ id: 'p', priceJmd: 100, status: 'deleted' }]).success,
    ).toBe(false)
    expect(pricesBatchSchema.safeParse([]).success).toBe(false)
  })

  it('keeps the exchange rate and markup in a sane range', () => {
    expect(pricingSettingsSchema.safeParse({ jmdPerUsd: 160, markupPercent: 10 }).success).toBe(
      true,
    )
    expect(pricingSettingsSchema.safeParse({ jmdPerUsd: 1.6, markupPercent: 10 }).success).toBe(
      false,
    )
    expect(pricingSettingsSchema.safeParse({ jmdPerUsd: 160, markupPercent: -5 }).success).toBe(
      false,
    )
  })

  it('checks zone fees and the cut-off time', () => {
    const ok = { id: 'z', active: true, feeUsd: '8', minOrderUsd: '25', cutoffTime: '15:00' }
    expect(zoneSchema.parse(ok).feeUsd).toBe(8)
    expect(zoneSchema.safeParse({ ...ok, cutoffTime: '3pm' }).success).toBe(false)
    expect(zoneSchema.safeParse({ ...ok, cutoffTime: '24:00' }).success).toBe(false)
  })
})
