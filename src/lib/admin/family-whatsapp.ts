import { formatClockTime } from '@/lib/format'

/**
 * The two WhatsApp messages the family gets (the public pages show the same wording as
 * examples). There is no WhatsApp API: the admin or driver taps the button on the order page,
 * WhatsApp opens with the message filled in, and they press send from ShipEast's own number.
 * If the family has no WhatsApp, the driver calls instead.
 */
export type FamilyMessage = 'on_the_way' | 'delivered'

const first = (name: string) => name.trim().split(/\s+/)[0] || name.trim()

export function familyMessage(
  kind: FamilyMessage,
  order: {
    recipientName: string
    senderName: string
    orderNo: string
    deliveredAt?: string | null
  },
): string {
  const to = first(order.recipientName)
  const from = first(order.senderName)
  if (kind === 'on_the_way')
    return `Hi ${to}, this is ShipEast. Your groceries from ${from} are on the way (order ${order.orderNo}). The driver will call when they are close.`
  const time = order.deliveredAt
    ? ` at ${formatClockTime(
        new Date(order.deliveredAt).toLocaleTimeString('en-GB', {
          timeZone: 'America/Jamaica',
          hour: '2-digit',
          minute: '2-digit',
        }),
      )}`
    : ''
  return `Hi ${to}, your groceries from ${from} were delivered${time} (order ${order.orderNo}). Thank you for choosing ShipEast.`
}

/** A `wa.me` link for a Jamaican number (10 digits gets the 1 country code), message filled in. */
export function whatsappLink(phone: string, text: string): string | null {
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 10) return null
  const full = digits.length === 10 ? `1${digits}` : digits
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`
}
