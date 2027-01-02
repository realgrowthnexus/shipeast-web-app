import { describe, expect, it } from 'vitest'
import type { Faq } from '@/lib/types'
import {
  pickFavourites,
  pickHomeDepartments,
  basketsLead,
  SPEED_LABEL,
  buildReceipt,
  earliestCutoff,
  joinParishes,
  pickHomeFaqs,
  RECEIPT_MAX_LINES,
  pickFeaturedBaskets,
  pickShelf,
  SHELF_SIZE,
} from './home'

const products = [
  { id: 'p1', name: 'Long Grain Rice', priceCents: 1200 },
  { id: 'p2', name: 'Corned Beef', priceCents: 450 },
  { id: 'p3', name: 'Flour', priceCents: 375 },
]

describe('buildReceipt', () => {
  it('prices each line in J$ at the live rate, quantity included', () => {
    const r = buildReceipt(
      {
        name: 'Family Food Basket',
        items: [
          { productId: 'p1', quantity: 1 },
          { productId: 'p2', quantity: 2 },
        ],
      },
      products,
      157,
    )
    expect(r).toEqual({
      basketName: 'Family Food Basket',
      lines: [
        { qty: 1, name: 'Long Grain Rice', jmd: 1880 },
        { qty: 2, name: 'Corned Beef', jmd: 1410 },
      ],
      more: 0,
      totalJmd: 3290,
    })
  })

  it('the total is the sum of the lines', () => {
    const r = buildReceipt(
      { name: 'B', items: products.map((p) => ({ productId: p.id, quantity: 3 })) },
      products,
      160,
    )!
    expect(r.totalJmd).toBe(r.lines.reduce((s, l) => s + l.jmd, 0))
  })

  it('shows at most seven lines and counts the rest', () => {
    const many = Array.from({ length: 10 }, (_, i) => ({
      id: `x${i}`,
      name: `Item ${i}`,
      priceCents: 100,
    }))
    const r = buildReceipt(
      { name: 'Big', items: many.map((p) => ({ productId: p.id, quantity: 1 })) },
      many,
      150,
    )!
    expect(r.lines).toHaveLength(RECEIPT_MAX_LINES)
    expect(r.more).toBe(3)
    expect(r.totalJmd).toBe(10 * 150)
  })

  it('skips missing products and returns null when nothing is left', () => {
    const r = buildReceipt(
      {
        name: 'B',
        items: [
          { productId: 'gone', quantity: 1 },
          { productId: 'p3', quantity: 1 },
        ],
      },
      products,
      157,
    )!
    expect(r.lines.map((l) => l.name)).toEqual(['Flour'])
    expect(
      buildReceipt({ name: 'B', items: [{ productId: 'gone', quantity: 1 }] }, products, 157),
    ).toBeNull()
  })
})

describe('joinParishes', () => {
  it('reads naturally for one, two and three', () => {
    expect(joinParishes([])).toBe('')
    expect(joinParishes(['St. Thomas'])).toBe('St. Thomas')
    expect(joinParishes(['St. Thomas', 'Kingston'])).toBe('St. Thomas and Kingston')
    expect(joinParishes(['St. Thomas', 'Kingston', 'St. Andrew'])).toBe(
      'St. Thomas, Kingston and St. Andrew',
    )
  })
})

describe('earliestCutoff', () => {
  it('picks the earliest time, padding single-digit hours', () => {
    expect(earliestCutoff([])).toBeNull()
    expect(earliestCutoff([{ cutoffTime: '13:00' }, { cutoffTime: '9:30' }])).toBe('9:30')
    expect(earliestCutoff([{ cutoffTime: '13:00' }, { cutoffTime: '12:45' }])).toBe('12:45')
  })
})

describe('pickHomeFaqs', () => {
  const faq = (id: string, sort: number): Faq => ({
    id,
    sort,
    group: 'Ordering',
    question: id,
    answer: id,
  })
  it('keeps the preferred order and fills gaps from the lowest sort', () => {
    const faqs = [
      faq('faq-2', 2),
      faq('faq-4', 4),
      faq('faq-1', 1),
      faq('faq-3', 3),
      faq('faq-6', 6),
    ]
    expect(pickHomeFaqs(faqs).map((f) => f.id)).toEqual([
      'faq-1',
      'faq-6',
      'faq-4',
      'faq-2',
      'faq-3',
    ])
  })
})

describe('basketsLead', () => {
  it('names the featured occasions', () => {
    expect(basketsLead(['everyday', 'baby', 'christmas'])).toBe(
      'Put together for the usual needs: the weekly shop, a new baby, Christmas. Add one in a tap.',
    )
  })
})

describe('SPEED_LABEL', () => {
  it('names every delivery speed', () => {
    expect(SPEED_LABEL).toEqual({
      same_day: 'Same day',
      next_day: 'Next day',
      scheduled: 'Scheduled',
    })
  })
})

describe('pickShelf', () => {
  const p = (
    id: string,
    extra: Partial<{ status: 'visible' | 'out_of_stock'; featured: boolean; photo: boolean }> = {},
  ) => ({
    id,
    status: extra.status ?? ('visible' as const),
    featured: extra.featured ?? false,
    photo: extra.photo ?? true,
  })
  const hasPhoto = (x: { photo: boolean }) => x.photo

  it('puts featured products first and keeps catalogue order otherwise', () => {
    const list = [p('a'), p('b', { featured: true }), p('c'), p('d', { featured: true })]
    expect(pickShelf(list, hasPhoto).map((x) => x.id)).toEqual(['b', 'd', 'a', 'c'])
  })

  it('leaves out products with no photo or not on sale today', () => {
    const list = [p('a', { photo: false }), p('b', { status: 'out_of_stock' }), p('c')]
    expect(pickShelf(list, hasPhoto).map((x) => x.id)).toEqual(['c'])
  })

  it('stops at the shelf size', () => {
    const list = Array.from({ length: 9 }, (_, i) => p(`p${i}`))
    expect(pickShelf(list, hasPhoto)).toHaveLength(SHELF_SIZE)
    expect(pickShelf(list, hasPhoto, 2)).toHaveLength(2)
  })
})

describe('pickFeaturedBaskets', () => {
  const b = (id: string, featured: boolean) => ({ basket: { id, featured } })
  const ids = (list: { basket: { id: string } }[]) => list.map((x) => x.basket.id)

  it('drops unavailable featured baskets and tops up from the rest', () => {
    const all = [b('a', true), b('b', true), b('d', false), b('c', true)]
    expect(ids(pickFeaturedBaskets(all, new Set(['b'])))).toEqual(['a', 'c', 'd'])
  })

  it('never returns an unavailable basket', () => {
    const all = [b('a', true), b('b', false)]
    expect(pickFeaturedBaskets(all, new Set(['a', 'b']))).toEqual([])
  })

  it('keeps at most size', () => {
    const all = ['a', 'b', 'c', 'd', 'e'].map((id) => b(id, true))
    expect(pickFeaturedBaskets(all, new Set())).toHaveLength(3)
  })
})

describe('home v4 pickers', () => {
  const cats = [
    { slug: 'a', count: 3 },
    { slug: 'b', count: 0 },
    { slug: 'c', count: 5 },
    { slug: 'd', count: 1 },
  ]

  it('departments: the wanted ones first, empty ones never, topped up to size', () => {
    expect(pickHomeDepartments(cats, ['c', 'b', 'x'], 3).map((c) => c.slug)).toEqual([
      'c',
      'a',
      'd',
    ])
  })

  it('favourites: curated and on sale first, topped up without repeats', () => {
    const p = (id: string, status = 'visible') => ({ id, slug: id, status })
    const all = [p('a'), p('b', 'out_of_stock'), p('c')]
    const fallback = [p('c'), p('e'), p('f')]
    expect(pickFavourites(all, ['a', 'b', 'c'], fallback, 4).map((x) => x.id)).toEqual([
      'a',
      'c',
      'e',
      'f',
    ])
  })
})
