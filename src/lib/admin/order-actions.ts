'use server'

import { revalidatePath } from 'next/cache'
import { queueOrderEmails } from '@/lib/email/notify'
import { getAccount } from '@/lib/auth/session'
import type { ActionResult } from '@/lib/admin/actions'
import { getAdmin } from '@/lib/admin/guard'
import {
  canCancel,
  canMove,
  parseJmdCents,
  parseUsdCents,
  SIMPLE_MOVES,
  type SimpleMove,
} from '@/lib/admin/order-flow'
import { isDemoMode } from '@/lib/env'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { supabaseServer } from '@/lib/supabase/server'
import type { ItemOutcome, OrderStatus } from '@/lib/types'

/**
 * What the admin does to an order. Each action checks the admin, validates its input, and
 * writes with the admin's own session, so row-level security and the order lifecycle trigger
 * check it again. The one exception is a bank transfer: it is recorded through
 * `record_payment` (service role), the same path PayPal payments take, so the amount is
 * checked against the order total and a payment row is kept.
 */

const ORDER_NO = /^SE-\d{4,9}$/
const UUID = /^[0-9a-f-]{36}$/i
const MAX_PHOTO_BYTES = 8 * 1024 * 1024
const PHOTO_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'image/heif': 'heif',
}

const fail = (message: string, errors?: Record<string, string>): ActionResult => ({
  ok: false,
  message,
  errors,
})

interface Loaded {
  id: string
  status: OrderStatus
  total_cents: number
  payment_method: string
}

/** The signed-in admin's user id and the order, or a refusal to show. */
async function start(
  form: FormData,
): Promise<{ userId: string; orderNo: string; order: Loaded } | ActionResult> {
  if (!(await getAdmin())) return fail('Your session ended. Sign in again.')
  if (isDemoMode()) return fail('Orders can’t be changed on the preview site.')
  const account = await getAccount()
  if (!account) return fail('Your session ended. Sign in again.')
  const orderNo = String(form.get('orderNo') ?? '')
  if (!ORDER_NO.test(orderNo)) return fail('That order number isn’t valid.')
  const supabase = await supabaseServer()
  const { data, error } = await supabase
    .from('orders')
    .select('id, status, total_cents, payment_method')
    .eq('order_no', orderNo)
    .maybeSingle()
  if (error || !data) return fail(`Order ${orderNo} wasn’t found.`)
  return { userId: account.id, orderNo, order: data as Loaded }
}

function isRefusal(x: unknown): x is ActionResult {
  return typeof x === 'object' && x !== null && 'ok' in x
}

function done(orderNo: string, message: string): ActionResult {
  queueOrderEmails(orderNo)
  revalidatePath('/admin/orders')
  revalidatePath(`/admin/orders/${orderNo}`)
  revalidatePath('/admin')
  return { ok: true, message }
}

/** A database refusal (the lifecycle trigger's own words) or a generic retry message. */
function dbError(error: { message?: string; code?: string } | null): ActionResult {
  if (error?.code === '23514' && error.message) return fail(error.message)
  return fail('That didn’t save. Reload the page and try again.')
}

async function setStatus(
  orderId: string,
  to: OrderStatus,
  extra: Record<string, unknown> = {},
): Promise<ActionResult | null> {
  const supabase = await supabaseServer()
  const { data, error } = await supabase
    .from('orders')
    .update({ status: to, ...extra })
    .eq('id', orderId)
    .select('id')
  if (error) return dbError(error)
  if (!data?.length) return fail('You don’t have permission to change this order.')
  return null
}

const MOVE_DONE: Record<SimpleMove, string> = {
  confirmed: 'Order confirmed.',
  shopping: 'Shopping started. Tick the items as you go.',
  out_for_delivery: 'Marked out for delivery.',
  closed: 'Order closed.',
}

/** One-button steps: confirm, start shopping, set off, close. */
export async function moveOrderAction(_prev: ActionResult | null, form: FormData) {
  const s = await start(form)
  if (isRefusal(s)) return s
  const to = String(form.get('to') ?? '') as SimpleMove
  if (!SIMPLE_MOVES.includes(to) || !canMove(s.order.status, to)) {
    return fail('This order has moved on. Reload the page to see where it is.')
  }
  return (await setStatus(s.order.id, to)) ?? done(s.orderNo, MOVE_DONE[to])
}

/** The bank transfer has arrived: record it like any other payment. */
export async function confirmTransferAction(_prev: ActionResult | null, form: FormData) {
  const s = await start(form)
  if (isRefusal(s)) return s
  if (s.order.payment_method !== 'bank_transfer')
    return fail('This order isn’t paid by bank transfer.')
  if (!canMove(s.order.status, 'paid')) return fail('This order is already paid or closed.')

  const amount = parseUsdCents(String(form.get('amount') ?? ''))
  if (amount === null || amount <= 0) {
    return fail('Check the amount.', {
      amount: 'Type the amount received in US dollars, like 46.19.',
    })
  }
  const reference = String(form.get('reference') ?? '')
    .trim()
    .slice(0, 80)
  if (amount !== s.order.total_cents) {
    return fail('Check the amount.', {
      amount: `The order total is USD$${(s.order.total_cents / 100).toFixed(2)}. Ask the sender to send the difference, or contact them before confirming.`,
    })
  }

  const { data, error } = await supabaseAdmin().rpc('record_payment', {
    p_order_no: s.orderNo,
    p_provider: 'bank_transfer',
    // Scoped to the order, so one bank reference typed twice can't touch another order's payment.
    p_provider_ref: `${s.orderNo}:${reference || 'transfer'}`,
    p_amount_cents: amount,
    p_status: 'captured',
    p_raw: { confirmed_by: s.userId, reference },
  })
  if (error || data !== 'paid')
    return fail('The payment didn’t save. Reload the page and try again.')
  return done(s.orderNo, 'Transfer confirmed. The order is paid.')
}

/** Who shops and delivers: a driver from the list, or the admin themself. */
export async function assignDriverAction(_prev: ActionResult | null, form: FormData) {
  const s = await start(form)
  if (isRefusal(s)) return s
  if (!canMove(s.order.status, 'driver_assigned')) {
    return fail('This order can’t take a driver now. Reload the page to see where it is.')
  }
  const choice = String(form.get('driver') ?? '')
  const supabase = await supabaseServer()
  let driverId: string
  if (choice === 'me') {
    driverId = s.userId
    // The admin becomes a driver record (once) so the order can be assigned to them.
    const { error } = await supabase
      .from('drivers')
      .upsert({ id: driverId, active: true }, { onConflict: 'id', ignoreDuplicates: true })
    if (error) return dbError(error)
  } else if (UUID.test(choice)) {
    driverId = choice
  } else {
    return fail('Choose who delivers this order.', { driver: 'Choose a driver.' })
  }
  return (
    (await setStatus(s.order.id, 'driver_assigned', { driver_id: driverId })) ??
    done(s.orderNo, choice === 'me' ? 'You’re delivering this order.' : 'Driver assigned.')
  )
}

/** While shopping: found, swapped for something similar, or missing. */
export async function markItemAction(_prev: ActionResult | null, form: FormData) {
  const s = await start(form)
  if (isRefusal(s)) return s
  if (s.order.status !== 'shopping') return fail('Items can be ticked only while shopping.')
  const itemId = String(form.get('itemId') ?? '')
  const outcome = String(form.get('outcome') ?? '') as ItemOutcome
  if (!UUID.test(itemId) || !['pending', 'found', 'substituted', 'missing'].includes(outcome)) {
    return fail('That item couldn’t be updated.')
  }
  const note = String(form.get('note') ?? '')
    .trim()
    .slice(0, 200)
  if (outcome === 'substituted' && !note) {
    return fail('Say what you bought instead.', { note: 'Say what you bought instead.' })
  }
  const supabase = await supabaseServer()
  const { data, error } = await supabase
    .from('order_items')
    .update({ outcome, substitute_note: outcome === 'substituted' ? note : null })
    .eq('id', itemId)
    .eq('order_id', s.order.id)
    .select('id')
  if (error || !data?.length) return fail('That item couldn’t be updated. Reload and try again.')
  return done(s.orderNo, 'Item updated.')
}

async function savePhoto(
  s: { userId: string; order: Loaded },
  kind: 'receipt' | 'door',
  file: FormDataEntryValue | null,
): Promise<ActionResult | null> {
  if (!(file instanceof File) || file.size === 0) {
    return fail('Add the photo.', { photo: 'Take or choose a photo.' })
  }
  const ext = PHOTO_TYPES[file.type]
  if (!ext) return fail('Use a photo.', { photo: 'Use a JPEG, PNG, WebP or HEIC photo.' })
  if (file.size > MAX_PHOTO_BYTES) {
    return fail('That photo is too large.', { photo: 'Use a photo under 8 MB.' })
  }
  const supabase = await supabaseServer()
  const path = `${s.order.id}/${kind}-${Date.now()}.${ext}`
  const { error: upload } = await supabase.storage
    .from(kind === 'receipt' ? 'receipts' : 'door-photos')
    .upload(path, file, { contentType: file.type, upsert: false })
  if (upload) return fail('The photo didn’t upload. Check the connection and try again.')
  const { error } = await supabase
    .from('order_photos')
    .insert({ order_id: s.order.id, kind, storage_path: path, taken_by: s.userId })
  return error ? dbError(error) : null
}

/** Shopping done: the till receipt photo and its total. */
export async function markShoppedAction(_prev: ActionResult | null, form: FormData) {
  const s = await start(form)
  if (isRefusal(s)) return s
  if (s.order.status !== 'shopping') return fail('This order isn’t being shopped.')
  const receiptTotal = parseJmdCents(String(form.get('receiptTotal') ?? ''))
  if (receiptTotal === null || receiptTotal <= 0) {
    return fail('Check the receipt total.', {
      receiptTotal: 'Type the total on the till receipt in J$, like 12,450.',
    })
  }
  const supabase = await supabaseServer()
  const { count } = await supabase
    .from('order_items')
    .select('id', { count: 'exact', head: true })
    .eq('order_id', s.order.id)
    .eq('outcome', 'pending')
  if (count) {
    return fail(
      `Tick every item first: ${count} still ${count === 1 ? 'needs' : 'need'} an answer.`,
    )
  }
  const photo = await savePhoto(s, 'receipt', form.get('photo'))
  if (photo) return photo
  return (
    (await setStatus(s.order.id, 'shopped', { receipt_total_cents: receiptTotal })) ??
    done(s.orderNo, 'Receipt saved. The sender can see it now.')
  )
}

/** At the door: the door photo and who took the bags. */
export async function markDeliveredAction(_prev: ActionResult | null, form: FormData) {
  const s = await start(form)
  if (isRefusal(s)) return s
  if (s.order.status !== 'out_for_delivery') return fail('This order isn’t out for delivery.')
  const receiver = String(form.get('receiver') ?? '')
    .trim()
    .slice(0, 80)
  if (!receiver) {
    return fail('Say who took the order.', { receiver: 'Type the name of the person who took it.' })
  }
  const photo = await savePhoto(s, 'door', form.get('photo'))
  if (photo) return photo
  return (
    (await setStatus(s.order.id, 'delivered', { receiver_name: receiver })) ??
    done(s.orderNo, 'Delivered. The sender can see the door photo now.')
  )
}

/** Nobody home, wrong address and the like. */
export async function failDeliveryAction(_prev: ActionResult | null, form: FormData) {
  const s = await start(form)
  if (isRefusal(s)) return s
  if (!canMove(s.order.status, 'failed_delivery')) return fail('This order isn’t out for delivery.')
  const reason = String(form.get('reason') ?? '')
    .trim()
    .slice(0, 300)
  if (!reason) return fail('Say what happened.', { reason: 'Say what happened at the door.' })
  return (
    (await setStatus(s.order.id, 'failed_delivery', { failure_reason: reason })) ??
    done(s.orderNo, 'Saved as a failed delivery.')
  )
}

/** Try the door again after a failed delivery. */
export async function retryDeliveryAction(_prev: ActionResult | null, form: FormData) {
  const s = await start(form)
  if (isRefusal(s)) return s
  if (s.order.status !== 'failed_delivery') return fail('This order isn’t a failed delivery.')
  return (
    (await setStatus(s.order.id, 'out_for_delivery')) ?? done(s.orderNo, 'Out for delivery again.')
  )
}

/** Stop an order before shopping starts. */
export async function cancelOrderAction(_prev: ActionResult | null, form: FormData) {
  const s = await start(form)
  if (isRefusal(s)) return s
  if (!canCancel(s.order.status)) return fail('This order can’t be cancelled now.')
  if (form.get('confirm') !== 'yes') {
    return fail('Tick the box to confirm.', { confirm: 'Tick to confirm you want to cancel.' })
  }
  const reason = String(form.get('reason') ?? '')
    .trim()
    .slice(0, 300)
  return (
    (await setStatus(s.order.id, 'cancelled', reason ? { failure_reason: reason } : {})) ??
    done(s.orderNo, 'Order cancelled.')
  )
}

/** The money went back to the sender (done in PayPal or by bank). */
export async function markRefundedAction(_prev: ActionResult | null, form: FormData) {
  const s = await start(form)
  if (isRefusal(s)) return s
  if (!canMove(s.order.status, 'refunded')) return fail('This order can’t be marked refunded now.')
  if (form.get('confirm') !== 'yes') {
    return fail('Tick the box to confirm.', { confirm: 'Tick to confirm the money was sent back.' })
  }
  return (
    (await setStatus(s.order.id, 'refunded', { payment_status: 'refunded' })) ??
    done(s.orderNo, 'Marked refunded.')
  )
}
