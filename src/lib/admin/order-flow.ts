import type { OrderStatus } from '@/lib/types'

/**
 * How the admin panel groups and moves orders. Mirrors `order_transition_allowed` in the
 * database (migration 0005); the database still has the last word on every change.
 */

export const ORDER_VIEWS = [
  {
    key: 'todo',
    label: 'To do',
    statuses: ['awaiting_payment', 'paid', 'confirmed', 'awaiting_driver', 'failed_delivery'],
  },
  {
    key: 'active',
    label: 'On the way',
    statuses: ['driver_assigned', 'shopping', 'shopped', 'out_for_delivery'],
  },
  { key: 'done', label: 'Delivered', statuses: ['delivered', 'closed'] },
  { key: 'stopped', label: 'Cancelled', statuses: ['cancelled', 'refunded', 'payment_failed'] },
  { key: 'all', label: 'All', statuses: [] },
] as const satisfies readonly { key: string; label: string; statuses: readonly OrderStatus[] }[]

export type OrderView = (typeof ORDER_VIEWS)[number]['key']

export function parseView(value: string | string[] | undefined): OrderView {
  const v = Array.isArray(value) ? value[0] : value
  return ORDER_VIEWS.some((x) => x.key === v) ? (v as OrderView) : 'todo'
}

export function viewStatuses(view: OrderView): readonly OrderStatus[] {
  return ORDER_VIEWS.find((v) => v.key === view)?.statuses ?? []
}

const ALLOWED: Record<OrderStatus, readonly OrderStatus[]> = {
  awaiting_payment: ['paid', 'payment_failed', 'cancelled'],
  payment_failed: ['awaiting_payment', 'paid', 'cancelled'],
  paid: ['confirmed', 'cancelled'],
  confirmed: ['awaiting_driver', 'driver_assigned', 'cancelled'],
  awaiting_driver: ['driver_assigned', 'cancelled'],
  driver_assigned: ['awaiting_driver', 'shopping', 'cancelled'],
  shopping: ['shopped'],
  shopped: ['out_for_delivery'],
  out_for_delivery: ['delivered', 'failed_delivery'],
  failed_delivery: ['out_for_delivery', 'refunded'],
  delivered: ['closed'],
  closed: [],
  cancelled: ['refunded'],
  refunded: [],
}

export function canMove(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED[from].includes(to)
}

/**
 * Plain moves an admin makes with one button (no photo, driver or payment to record).
 * Photos, drivers, payments, cancelling and failed deliveries have their own forms.
 */
export const SIMPLE_MOVES = ['confirmed', 'shopping', 'out_for_delivery', 'closed'] as const
export type SimpleMove = (typeof SIMPLE_MOVES)[number]

/** The one thing to do next, in the admin's words. Null when the order needs nothing more. */
export function nextStep(status: OrderStatus, paymentMethod: string): string | null {
  switch (status) {
    case 'awaiting_payment':
      return paymentMethod === 'bank_transfer'
        ? 'Check the bank account. When the transfer arrives, confirm it here.'
        : 'The sender hasn’t finished paying by PayPal or card yet. Nothing to do.'
    case 'payment_failed':
      return 'The payment failed. The sender can try again; nothing to do.'
    case 'paid':
      return 'Check the items and the address, then confirm the order.'
    case 'confirmed':
    case 'awaiting_driver':
      return 'Choose who shops and delivers this order.'
    case 'driver_assigned':
      return 'At the store, start shopping.'
    case 'shopping':
      return 'Tick each item as it goes in the trolley, then photograph the till receipt.'
    case 'shopped':
      return 'Load the bags and set off.'
    case 'out_for_delivery':
      return 'At the door, photograph the delivery and note who took it.'
    case 'failed_delivery':
      return 'Call the family and try again, or refund the sender.'
    case 'delivered':
      return 'Refund anything missing in PayPal or by bank, then close the order.'
    case 'cancelled':
      return 'If the sender paid, refund them in PayPal or by bank, then mark it refunded.'
    case 'closed':
    case 'refunded':
      return null
  }
}

/** Statuses an order can be cancelled from (before shopping starts). */
export function canCancel(status: OrderStatus): boolean {
  return canMove(status, 'cancelled')
}

/** USD typed by the admin ("46.19", "$46.19", "1,046.19") to cents, or null if it isn't money. */
export function parseUsdCents(input: string): number | null {
  const clean = input.replace(/[\s$,]|USD/gi, '')
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(clean)) return null
  return Math.round(Number(clean) * 100)
}

/** J$ typed by the admin ("12,450" or "12450.50") to J$ cents, or null if it isn't money. */
export function parseJmdCents(input: string): number | null {
  const clean = input.replace(/[\s$,]|J/gi, '')
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(clean)) return null
  return Math.round(Number(clean) * 100)
}
