import { describe, expect, it } from 'vitest'
import { familyMessage, whatsappLink } from './family-whatsapp'

const order = { recipientName: 'Paulette Brown', senderName: 'Andre Brown', orderNo: 'SE-10428' }

describe('family WhatsApp messages', () => {
  it('uses first names and the order number', () => {
    const m = familyMessage('on_the_way', order)
    expect(m).toContain('Hi Paulette')
    expect(m).toContain('from Andre')
    expect(m).toContain('SE-10428')
  })
  it('gives the delivery time in Jamaica time', () => {
    const m = familyMessage('delivered', { ...order, deliveredAt: '2027-01-05T17:52:00Z' })
    expect(m).toContain('at 12:52 PM')
  })
  it('builds a wa.me link with the country code', () => {
    expect(whatsappLink('876-797-4301', 'Hi there')).toBe(
      'https://wa.me/18767974301?text=Hi%20there',
    )
    expect(whatsappLink('18767974301', 'x')).toBe('https://wa.me/18767974301?text=x')
    expect(whatsappLink('123', 'x')).toBeNull()
  })
})
