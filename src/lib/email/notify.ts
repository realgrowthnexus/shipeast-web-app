import 'server-only'
import { after } from 'next/server'
import { loadSettings } from '@/lib/data/source'
import { isDemoMode } from '@/lib/env'
import { formatJamaicanPhone } from '@/lib/format'
import { site } from '@/lib/site'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendEmail } from './send'
import { emailsFor, TEMPLATES, type EmailContext, type EmailOrder } from './templates'

/**
 * Order emails. Call `queueOrderEmails(orderNo)` after anything that changes an order: it reads
 * the order as it is now, works out which emails that step calls for, and sends each one that
 * hasn't gone out before. The `order_emails` table (migration 0022) holds one row per order
 * and kind, so a step reached twice never sends twice. Sending runs after the response, and a
 * failure is logged and recorded, never shown to the sender or the admin.
 */

const ORDER_NO = /^SE-\d{4,9}$/

interface Row {
  id: string
  order_no: string
  tracking_token: string
  status: string
  payment_method: EmailOrder['paymentMethod']
  sender_name: string
  sender_email: string
  recipient_name: string
  recipient_phone: string
  community: string
  parish: string
  delivery_date: string
  subtotal_cents: number
  discount_cents: number
  tax_cents: number | null
  delivery_fee_cents: number
  total_cents: number
  receipt_total_cents: number | null
  receiver_name: string | null
  failure_reason: string | null
  order_items: {
    name: string
    size: string
    quantity: number
    outcome: EmailOrder['items'][number]['outcome']
    substitute_note: string | null
    sort: number
  }[]
}

async function loadOrder(orderNo: string): Promise<(EmailOrder & { id: string }) | null> {
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select(
      'id, order_no, tracking_token, status, payment_method, sender_name, sender_email, recipient_name, recipient_phone, community, parish, delivery_date, subtotal_cents, discount_cents, tax_cents, delivery_fee_cents, total_cents, receipt_total_cents, receiver_name, failure_reason, order_items(name, size, quantity, outcome, substitute_note, sort)',
    )
    .eq('order_no', orderNo)
    .maybeSingle<Row>()
  if (error) throw new Error(`Loading ${orderNo} for email failed: ${error.message}`)
  if (!data) return null
  return {
    id: data.id,
    orderNo: data.order_no,
    token: data.tracking_token,
    status: data.status,
    paymentMethod: data.payment_method,
    senderName: data.sender_name,
    senderEmail: data.sender_email,
    recipientName: data.recipient_name,
    recipientPhone: data.recipient_phone,
    community: data.community,
    parish: data.parish,
    deliveryDate: data.delivery_date,
    subtotalCents: data.subtotal_cents,
    discountCents: data.discount_cents,
    taxCents: data.tax_cents ?? 0,
    deliveryFeeCents: data.delivery_fee_cents,
    totalCents: data.total_cents,
    receiptTotalCents: data.receipt_total_cents,
    receiverName: data.receiver_name,
    failureReason: data.failure_reason,
    items: [...data.order_items]
      .sort((a, b) => a.sort - b.sort)
      .map((i) => ({
        name: i.name,
        size: i.size,
        quantity: i.quantity,
        outcome: i.outcome,
        substituteNote: i.substitute_note,
      })),
  }
}

async function context(): Promise<EmailContext & { adminEmail: string }> {
  const s = await loadSettings()
  const contactEmail = s.email || site.email
  return {
    siteUrl: site.url,
    company: site.company,
    whatsapp: s.whatsapp ? (formatJamaicanPhone(s.whatsapp) ?? s.whatsapp) : '',
    contactEmail,
    bank: s.bankTransfer,
    hoursToPay: s.bankTransferHoursToPay,
    adminEmail: process.env.ORDER_ALERT_EMAIL?.trim() || contactEmail,
  }
}

/** Sends whatever the order's current step calls for. Never throws. */
export async function sendOrderEmails(orderNo: string): Promise<void> {
  if (isDemoMode() || !ORDER_NO.test(orderNo)) return
  try {
    const order = await loadOrder(orderNo)
    if (!order) return
    const due = emailsFor(order)
    if (!due.length) return
    const ctx = await context()
    const db = supabaseAdmin()

    for (const { kind, to } of due) {
      const recipient = to === 'admin' ? ctx.adminEmail : order.senderEmail
      // Claim first: a second caller hits the primary key and stops here.
      const { error: claimError } = await db
        .from('order_emails')
        .insert({ order_id: order.id, kind, recipient })
      if (claimError) {
        if (claimError.code !== '23505')
          console.error(`Email ${kind} for ${orderNo}: claim failed`, claimError)
        continue
      }
      const result = await sendEmail(recipient, TEMPLATES[kind](order, ctx))
      if (result.status === 'failed')
        console.error(`Email ${kind} for ${orderNo} failed: ${result.error}`)
      await db
        .from('order_emails')
        .update({
          status: result.status,
          provider_id: result.status === 'sent' ? result.id : null,
          error:
            result.status === 'failed'
              ? result.error.slice(0, 500)
              : result.status === 'skipped'
                ? result.reason
                : null,
          sent_at: result.status === 'sent' ? new Date().toISOString() : null,
        })
        .eq('order_id', order.id)
        .eq('kind', kind)
    }
  } catch (error) {
    console.error(`Order emails for ${orderNo} failed`, error)
  }
}

/** Runs `sendOrderEmails` once the response has gone out, so no page waits on email. */
export function queueOrderEmails(orderNo: string): void {
  after(() => sendOrderEmails(orderNo))
}
