import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  canCancel,
  canMove,
  nextStep,
  ORDER_VIEWS,
  parseJmdCents,
  parseUsdCents,
  parseView,
} from '@/lib/admin/order-flow'
import { ORDER_STATUS } from '@/lib/order-status'
import type { OrderStatus } from '@/lib/types'

const statuses = Object.keys(ORDER_STATUS) as OrderStatus[]

describe('order moves', () => {
  it('match the database lifecycle exactly', () => {
    const sql = readFileSync('supabase/migrations/0005_orders.sql', 'utf8')
    const pairs = [...sql.matchAll(/\('([a-z_]+)', '([a-z_]+)'\)/g)].map((m) => `${m[1]}>${m[2]}`)
    const ours = statuses.flatMap((from) =>
      statuses.filter((to) => canMove(from, to)).map((to) => `${from}>${to}`),
    )
    expect(ours.sort()).toEqual([...new Set(pairs)].sort())
  })

  it('cancels only before shopping starts', () => {
    expect(canCancel('paid')).toBe(true)
    expect(canCancel('driver_assigned')).toBe(true)
    expect(canCancel('shopping')).toBe(false)
    expect(canCancel('delivered')).toBe(false)
  })
})

describe('order views', () => {
  it('put every status in exactly one group', () => {
    const grouped = ORDER_VIEWS.flatMap((v) => [...v.statuses])
    expect(grouped.sort()).toEqual([...statuses].sort())
  })

  it('fall back to "To do" for anything unknown', () => {
    expect(parseView('done')).toBe('done')
    expect(parseView('evil')).toBe('todo')
    expect(parseView(undefined)).toBe('todo')
    expect(parseView(['active', 'done'])).toBe('active')
  })
})

describe('next step', () => {
  it('has a step for every open order and none for finished ones', () => {
    for (const s of statuses) {
      const step = nextStep(s, 'bank_transfer')
      if (s === 'closed' || s === 'refunded') expect(step).toBeNull()
      else expect(step).toBeTruthy()
    }
  })

  it('asks to check the bank only for bank transfers', () => {
    expect(nextStep('awaiting_payment', 'bank_transfer')).toMatch(/bank/)
    expect(nextStep('awaiting_payment', 'paypal')).toMatch(/Nothing to do/)
  })
})

describe('money typed by the admin', () => {
  it('reads US dollars', () => {
    expect(parseUsdCents('46.19')).toBe(4619)
    expect(parseUsdCents('$1,046.1')).toBe(104610)
    expect(parseUsdCents('USD$ 50')).toBe(5000)
    expect(parseUsdCents('46.199')).toBeNull()
    expect(parseUsdCents('-5')).toBeNull()
    expect(parseUsdCents('')).toBeNull()
  })

  it('reads Jamaican dollars', () => {
    expect(parseJmdCents('12,450')).toBe(1245000)
    expect(parseJmdCents('J$ 7390.50')).toBe(739050)
    expect(parseJmdCents('abc')).toBeNull()
  })
})
