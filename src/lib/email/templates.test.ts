import { describe, expect, it } from 'vitest'
import { ORDER_STATUS } from '@/lib/order-status'
import type { OrderStatus } from '@/lib/types'
import {
  emailsFor,
  TEMPLATES,
  trackUrl,
  type EmailContext,
  type EmailKind,
  type EmailOrder,
} from './templates'

const ctx: EmailContext = {
  siteUrl: 'https://shipeastja.com',
  company: 'ShipEast Couriers & Bearer Service Ltd',
  whatsapp: '876-797-4301',
  contactEmail: 'info@shipeastja.com',
  bank: {
    bankName: 'Scotiabank',
    accountName: 'ShipEast Couriers & Bearer Service Ltd',
    accountNumber: '000123456',
    branch: 'Morant Bay',
    accountType: 'Savings',
    currency: 'USD',
    notes: '',
  },
  hoursToPay: 48,
}

const order: EmailOrder = {
  orderNo: 'SE-10001',
  token: 'a'.repeat(48),
  status: 'paid',
  paymentMethod: 'bank_transfer',
  senderName: 'Chris Brown',
  senderEmail: 'chris@example.com',
  recipientName: 'Marcia Brown',
  recipientPhone: '1-876-555-1234',
  community: 'Yallahs',
  parish: 'St. Thomas',
  deliveryDate: '2027-01-05',
  subtotalCents: 4000,
  discountCents: 0,
  taxCents: 600,
  deliveryFeeCents: 750,
  totalCents: 5350,
  receiptTotalCents: 452000,
  receiverName: 'Marcia Brown',
  failureReason: null,
  items: [
    { name: 'Rice', size: '5 lb', quantity: 2, outcome: 'found', substituteNote: null },
    {
      name: 'Oil',
      size: '1 L',
      quantity: 1,
      outcome: 'substituted',
      substituteNote: 'Other brand',
    },
    { name: 'Milk', size: '', quantity: 1, outcome: 'missing', substituteNote: null },
  ],
}

describe('emailsFor', () => {
  it('sends bank transfer instructions only for unpaid transfer orders', () => {
    expect(
      emailsFor({ status: 'awaiting_payment', paymentMethod: 'bank_transfer' }).map((e) => e.kind),
    ).toEqual(['transfer_instructions', 'admin_transfer_placed'])
    expect(emailsFor({ status: 'awaiting_payment', paymentMethod: 'paypal' })).toEqual([])
  })

  it('sends the paid emails to the sender and to ShipEast once paid', () => {
    for (const status of ['paid', 'confirmed', 'shopping']) {
      expect(emailsFor({ status, paymentMethod: 'paypal' })).toEqual([
        { kind: 'paid', to: 'sender' },
        { kind: 'admin_paid', to: 'admin' },
      ])
    }
  })

  it('has an answer for every status, and nothing for failed payments or closed orders', () => {
    for (const status of Object.keys(ORDER_STATUS) as OrderStatus[]) {
      expect(() => emailsFor({ status, paymentMethod: 'paypal' })).not.toThrow()
    }
    expect(emailsFor({ status: 'payment_failed', paymentMethod: 'paypal' })).toEqual([])
    expect(emailsFor({ status: 'closed', paymentMethod: 'paypal' })).toEqual([])
  })

  it('maps each delivery step to its email', () => {
    const kind = (status: string) => emailsFor({ status, paymentMethod: 'paypal' })[0]?.kind
    expect(kind('shopped')).toBe('shopped')
    expect(kind('out_for_delivery')).toBe('on_the_way')
    expect(kind('delivered')).toBe('delivered')
    expect(kind('failed_delivery')).toBe('failed_delivery')
    expect(kind('cancelled')).toBe('cancelled')
    expect(kind('refunded')).toBe('refunded')
  })
})

describe('templates', () => {
  const all = Object.keys(TEMPLATES) as EmailKind[]

  it('every email has a subject with the order number, HTML and text', () => {
    for (const kind of all) {
      const e = TEMPLATES[kind](order, ctx)
      expect(e.subject).toContain('SE-10001')
      expect(e.html).toMatch(/^<!doctype html>/)
      expect(e.text.length).toBeGreaterThan(40)
      expect(e.html).toContain('ShipEast Couriers &amp; Bearer Service Ltd')
      expect(e.html).not.toMatch(/gradient/i)
    }
  })

  it('sender emails link to the tracking page, admin emails to the admin order', () => {
    for (const kind of all) {
      const e = TEMPLATES[kind](order, ctx)
      if (kind.startsWith('admin_'))
        expect(e.html).toContain('https://shipeastja.com/admin/orders/SE-10001')
      else if (kind !== 'refunded' && kind !== 'cancelled')
        expect(e.html).toContain(trackUrl(ctx, order))
    }
  })

  it('formats money and dates the client way', () => {
    const paid = TEMPLATES.paid(order, ctx)
    expect(paid.text).toContain('USD$53.50')
    expect(paid.text).toContain('January 5, 2027')
    expect(TEMPLATES.shopped(order, ctx).text).toContain('J$4,520')
  })

  it('transfer instructions carry the bank details and the reference', () => {
    const e = TEMPLATES.transfer_instructions({ ...order, status: 'awaiting_payment' }, ctx)
    expect(e.text).toContain('Reference: SE-10001')
    expect(e.text).toContain('Account number: 000123456')
    expect(e.text).toContain('48 hours')
    expect(e.text).not.toContain('Notes')
  })

  it('the shopped email lists what was swapped and what was missing', () => {
    const e = TEMPLATES.shopped(order, ctx)
    expect(e.text).toContain('1 × Oil (1 L): Other brand')
    expect(e.text).toContain('1 × Milk')
    expect(e.text).not.toContain('We found everything')
  })

  it('escapes anything a sender typed', () => {
    const nasty = { ...order, recipientName: '<script>x</script>', senderName: 'A "B" & C' }
    for (const kind of all) {
      const e = TEMPLATES[kind](nasty, ctx)
      expect(e.html).not.toContain('<script>')
    }
  })

  it('never promises a guaranteed same-day delivery', () => {
    for (const kind of all) expect(TEMPLATES[kind](order, ctx).text).not.toMatch(/guarantee/i)
  })
})

describe('email colours', () => {
  it('uses only the brand role values from globals.css, and no gradients', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/app/globals.css', 'utf8').toLowerCase()
    const src = readFileSync('src/lib/email/templates.ts', 'utf8')
    const hexes = [...new Set(src.match(/#[0-9a-f]{6}\b/gi) ?? [])]
    expect(hexes.length).toBeGreaterThan(5)
    for (const hex of hexes) expect(css).toContain(hex.toLowerCase())
    expect(src).not.toMatch(/gradient/i)
  })
})
