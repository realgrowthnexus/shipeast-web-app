import 'server-only'
import { type OrderView, viewStatuses } from '@/lib/admin/order-flow'
import { supabaseServer } from '@/lib/supabase/server'
import type { ItemOutcome, OrderStatus, PaymentMethod, SubstitutionRule } from '@/lib/types'

/**
 * Orders as the admin sees them. Read with the admin's own session, so row-level security
 * (staff only) applies to every read, photos included.
 */

export interface AdminOrderRow {
  orderNo: string
  status: OrderStatus
  paymentMethod: PaymentMethod
  senderName: string
  recipientName: string
  community: string
  parish: string
  deliveryDate: string
  totalCents: number
  createdAt: string
}

export interface AdminOrder extends AdminOrderRow {
  id: string
  token: string
  paymentStatus: string
  senderEmail: string
  senderPhone: string | null
  recipientPhone: string
  street: string
  landmark: string
  deliveryNotes: string
  substitutionRule: SubstitutionRule
  giftMessage: string | null
  subtotalCents: number
  deliveryFeeCents: number
  discountCents: number
  taxCents: number
  jmdPerUsd: number
  /** Till receipt total in J$ cents. */
  receiptTotalCents: number | null
  receiverName: string | null
  failureReason: string | null
  driverId: string | null
  driverName: string | null
  paidAt: string | null
  deliveredAt: string | null
  store: string | null
  items: {
    id: string
    name: string
    size: string
    quantity: number
    unitPriceCents: number
    outcome: ItemOutcome
    substituteNote: string | null
  }[]
  events: { status: OrderStatus; at: string; by: string | null }[]
  photos: { receipt: { url: string; at: string } | null; door: { url: string; at: string } | null }
  payments: {
    provider: string
    ref: string | null
    amountCents: number
    status: string
    at: string
  }[]
}

export interface DriverOption {
  id: string
  name: string
  phone: string | null
}

const LIST_COLUMNS =
  'order_no, status, payment_method, sender_name, recipient_name, community, parish, delivery_date, total_cents, created_at'

interface ListRow {
  order_no: string
  status: OrderStatus
  payment_method: PaymentMethod
  sender_name: string
  recipient_name: string
  community: string
  parish: string
  delivery_date: string
  total_cents: number
  created_at: string
}

function toRow(r: ListRow): AdminOrderRow {
  return {
    orderNo: r.order_no,
    status: r.status,
    paymentMethod: r.payment_method,
    senderName: r.sender_name,
    recipientName: r.recipient_name,
    community: r.community,
    parish: r.parish,
    deliveryDate: r.delivery_date,
    totalCents: r.total_cents,
    createdAt: r.created_at,
  }
}

/** Orders in one view, oldest delivery day first for work still to do, newest first otherwise. */
export async function listAdminOrders(view: OrderView): Promise<AdminOrderRow[]> {
  const supabase = await supabaseServer()
  let query = supabase.from('orders').select(LIST_COLUMNS).limit(300)
  const statuses = viewStatuses(view)
  if (statuses.length) query = query.in('status', statuses)
  query =
    view === 'todo' || view === 'active'
      ? query.order('delivery_date', { ascending: true }).order('created_at', { ascending: true })
      : query.order('created_at', { ascending: false })
  const { data, error } = await query
  if (error) throw new Error(`Orders could not be read: ${error.message}`)
  return (data as ListRow[]).map(toRow)
}

/** How many orders sit in each view, for the filter labels and the overview. */
export async function countOrdersByStatus(): Promise<Partial<Record<OrderStatus, number>>> {
  const supabase = await supabaseServer()
  const { data, error } = await supabase.from('orders').select('status').limit(5000)
  if (error) throw new Error(`Orders could not be counted: ${error.message}`)
  const counts: Partial<Record<OrderStatus, number>> = {}
  for (const { status } of data as { status: OrderStatus }[]) {
    counts[status] = (counts[status] ?? 0) + 1
  }
  return counts
}

interface DetailRow extends ListRow {
  id: string
  tracking_token: string
  payment_status: string
  sender_email: string
  sender_phone: string | null
  recipient_phone: string
  street: string
  landmark: string
  delivery_notes: string
  substitution_rule: SubstitutionRule
  gift_message: string | null
  subtotal_cents: number
  delivery_fee_cents: number
  discount_cents: number
  tax_cents: number | null
  jmd_per_usd: number | string
  receipt_total_cents: number | null
  receiver_name: string | null
  failure_reason: string | null
  driver_id: string | null
  paid_at: string | null
  delivered_at: string | null
  order_items: {
    id: string
    name: string
    size: string
    quantity: number
    unit_price_cents: number
    outcome: ItemOutcome
    substitute_note: string | null
    sort: number
    products: { store: string } | null
  }[]
  order_events: {
    id: number
    to_status: OrderStatus
    created_at: string
    profiles: { full_name: string } | null
  }[]
  order_photos: { kind: 'receipt' | 'door'; storage_path: string; created_at: string }[]
  payments: {
    provider: string
    provider_ref: string | null
    amount_cents: number
    status: string
    created_at: string
  }[]
}

const DETAIL_COLUMNS = `*,
  order_items (id, name, size, quantity, unit_price_cents, outcome, substitute_note, sort, products (store)),
  order_events (id, to_status, created_at, profiles (full_name)),
  order_photos (kind, storage_path, created_at),
  payments (provider, provider_ref, amount_cents, status, created_at)`

/** Photo links last an hour; the admin page is re-read on every visit. */
const PHOTO_URL_SECONDS = 60 * 60

export async function getAdminOrder(orderNo: string): Promise<AdminOrder | null> {
  if (!/^SE-\d{4,9}$/.test(orderNo)) return null
  const supabase = await supabaseServer()
  const { data, error } = await supabase
    .from('orders')
    .select(DETAIL_COLUMNS)
    .eq('order_no', orderNo)
    .maybeSingle()
  if (error) throw new Error(`Order ${orderNo} could not be read: ${error.message}`)
  if (!data) return null
  const o = data as unknown as DetailRow

  let driverName: string | null = null
  if (o.driver_id) {
    const { data: p } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', o.driver_id)
      .maybeSingle()
    driverName = (p as { full_name: string } | null)?.full_name ?? null
  }

  const newest = (kind: 'receipt' | 'door') =>
    o.order_photos
      .filter((p) => p.kind === kind)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))[0]
  const sign = async (kind: 'receipt' | 'door') => {
    const photo = newest(kind)
    if (!photo) return null
    const { data: signed } = await supabase.storage
      .from(kind === 'receipt' ? 'receipts' : 'door-photos')
      .createSignedUrl(photo.storage_path, PHOTO_URL_SECONDS)
    return signed?.signedUrl ? { url: signed.signedUrl, at: photo.created_at } : null
  }
  const [receipt, door] = await Promise.all([sign('receipt'), sign('door')])

  const items = [...o.order_items].sort((a, b) => a.sort - b.sort)
  return {
    ...toRow(o),
    id: o.id,
    token: o.tracking_token,
    paymentStatus: o.payment_status,
    senderEmail: o.sender_email,
    senderPhone: o.sender_phone,
    recipientPhone: o.recipient_phone,
    street: o.street,
    landmark: o.landmark,
    deliveryNotes: o.delivery_notes,
    substitutionRule: o.substitution_rule,
    giftMessage: o.gift_message,
    subtotalCents: o.subtotal_cents,
    deliveryFeeCents: o.delivery_fee_cents,
    discountCents: o.discount_cents,
    taxCents: o.tax_cents ?? 0,
    jmdPerUsd: Number(o.jmd_per_usd),
    receiptTotalCents: o.receipt_total_cents,
    receiverName: o.receiver_name,
    failureReason: o.failure_reason,
    driverId: o.driver_id,
    driverName,
    paidAt: o.paid_at,
    deliveredAt: o.delivered_at,
    store: items.find((i) => i.products?.store)?.products?.store ?? null,
    items: items.map((i) => ({
      id: i.id,
      name: i.name,
      size: i.size,
      quantity: i.quantity,
      unitPriceCents: i.unit_price_cents,
      outcome: i.outcome,
      substituteNote: i.substitute_note,
    })),
    events: [...o.order_events]
      .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id - b.id)
      .map((e) => ({ status: e.to_status, at: e.created_at, by: e.profiles?.full_name ?? null })),
    photos: { receipt, door },
    payments: o.payments.map((p) => ({
      provider: p.provider,
      ref: p.provider_ref,
      amountCents: p.amount_cents,
      status: p.status,
      at: p.created_at,
    })),
  }
}

/** Active drivers, plus anyone already holding an order, for the "who delivers" choice. */
export async function listDrivers(): Promise<DriverOption[]> {
  const supabase = await supabaseServer()
  const { data, error } = await supabase
    .from('drivers')
    .select('id, active, profiles (full_name, phone)')
    .eq('active', true)
  if (error) throw new Error(`Drivers could not be read: ${error.message}`)
  return (
    data as unknown as {
      id: string
      profiles: { full_name: string; phone: string | null } | null
    }[]
  )
    .map((d) => ({
      id: d.id,
      name: d.profiles?.full_name || 'Unnamed driver',
      phone: d.profiles?.phone ?? null,
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}
