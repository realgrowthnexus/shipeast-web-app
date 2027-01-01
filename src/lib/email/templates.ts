import { formatDate, formatJmd, formatUsd } from '@/lib/format'
import type { BankTransferDetails } from '@/lib/types'

/**
 * Order emails, as pure functions of the order: no database, no network, so every email can be
 * unit-tested and previewed. Each returns a subject, an HTML body (inline styles and tables, the
 * only layout email apps agree on) and a plain-text body.
 *
 * Email apps ignore the site's CSS, so the brand colours are written out here as hex. They are
 * the role values from `src/app/globals.css`.
 */

const C = {
  crimson: '#AE0E31',
  blush: '#FFC6D3',
  page: '#F7F7F7',
  surface: '#FFFFFF',
  line: '#E5E5E5',
  ink: '#2B2326',
  body: '#474747',
  muted: '#666666',
  onDark: '#FFFFFF',
} as const

const FONT = "Figtree, 'Segoe UI', Helvetica, Arial, sans-serif"

export type EmailKind =
  | 'transfer_instructions'
  | 'paid'
  | 'shopped'
  | 'on_the_way'
  | 'delivered'
  | 'failed_delivery'
  | 'cancelled'
  | 'refunded'
  | 'admin_transfer_placed'
  | 'admin_paid'

export interface EmailOrder {
  orderNo: string
  token: string
  status: string
  paymentMethod: 'paypal' | 'card' | 'bank_transfer'
  senderName: string
  senderEmail: string
  recipientName: string
  recipientPhone: string
  community: string
  parish: string
  /** `YYYY-MM-DD`. */
  deliveryDate: string
  subtotalCents: number
  discountCents: number
  taxCents: number
  deliveryFeeCents: number
  totalCents: number
  /** J$ cents, from the till receipt. */
  receiptTotalCents: number | null
  receiverName: string | null
  failureReason: string | null
  items: {
    name: string
    size: string
    quantity: number
    outcome: 'pending' | 'found' | 'substituted' | 'missing'
    substituteNote: string | null
  }[]
}

export interface EmailContext {
  /** The public address, no trailing slash. */
  siteUrl: string
  company: string
  whatsapp: string
  contactEmail: string
  bank: BankTransferDetails
  hoursToPay: number
}

export interface Email {
  subject: string
  html: string
  text: string
}

// ---------- helpers ----------

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  )

const firstName = (name: string) => name.trim().split(/\s+/)[0] || 'there'
const day = (ymd: string) => formatDate(`${ymd}T17:00:00Z`)
export const trackUrl = (ctx: EmailContext, o: EmailOrder) => `${ctx.siteUrl}/track/${o.token}`
const photosUrl = (ctx: EmailContext, o: EmailOrder) => `${ctx.siteUrl}/track/${o.token}/photos`
const adminUrl = (ctx: EmailContext, o: EmailOrder) => `${ctx.siteUrl}/admin/orders/${o.orderNo}`

type Block =
  | { p: string }
  | { rows: [string, string][] }
  | { button: { label: string; href: string } }
  | { list: string[] }
  | { note: string }

function renderHtml(title: string, blocks: Block[], ctx: EmailContext, preheader: string) {
  const body = blocks
    .map((b) => {
      if ('p' in b)
        return `<p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:${C.body}">${esc(b.p)}</p>`
      if ('note' in b)
        return `<p style="margin:0 0 16px;font-size:13px;line-height:1.5;color:${C.muted}">${esc(b.note)}</p>`
      if ('list' in b)
        return `<ul style="margin:0 0 16px;padding-left:20px;font-size:15px;line-height:1.55;color:${C.body}">${b.list
          .map((li) => `<li style="margin:0 0 4px">${esc(li)}</li>`)
          .join('')}</ul>`
      if ('rows' in b)
        return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border-collapse:collapse;font-size:14px">${b.rows
          .map(
            ([k, v]) =>
              `<tr><td style="padding:8px 0;border-bottom:1px solid ${C.line};color:${C.muted};width:42%;vertical-align:top">${esc(k)}</td><td style="padding:8px 0;border-bottom:1px solid ${C.line};color:${C.ink};font-weight:600;vertical-align:top">${esc(v)}</td></tr>`,
          )
          .join('')}</table>`
      return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 20px"><tr><td style="background:${C.crimson};border-radius:8px"><a href="${esc(b.button.href)}" style="display:inline-block;padding:13px 22px;font-size:14px;font-weight:600;color:${C.onDark};text-decoration:none">${esc(b.button.label)}</a></td></tr></table>`
    })
    .join('\n')

  const contact = [
    ctx.whatsapp && `WhatsApp ${esc(ctx.whatsapp)}`,
    ctx.contactEmail &&
      `<a href="mailto:${esc(ctx.contactEmail)}" style="color:${C.muted}">${esc(ctx.contactEmail)}</a>`,
  ]
    .filter(Boolean)
    .join(' &nbsp;|&nbsp; ')

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:${C.page};font-family:${FONT}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.page}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="background:${C.crimson};border-radius:12px 12px 0 0;padding:18px 24px;font-size:18px;font-weight:800;color:${C.onDark}">Ship<span style="color:${C.blush}">East</span> <span style="font-weight:500;font-size:14px">Shop &amp; Send</span></td></tr>
<tr><td style="background:${C.surface};border-radius:0 0 12px 12px;padding:28px 24px 12px">
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;font-weight:600;color:${C.ink}">${esc(title)}</h1>
${body}
</td></tr>
<tr><td style="padding:18px 8px 0;font-size:12px;line-height:1.5;color:${C.muted};text-align:center">${esc(ctx.company)}<br>${contact}</td></tr>
</table></td></tr></table>
</body></html>`
}

function renderText(title: string, blocks: Block[], ctx: EmailContext) {
  const lines = [title, '']
  for (const b of blocks) {
    if ('p' in b) lines.push(b.p, '')
    else if ('note' in b) lines.push(b.note, '')
    else if ('list' in b) lines.push(...b.list.map((li) => `- ${li}`), '')
    else if ('rows' in b) lines.push(...b.rows.map(([k, v]) => `${k}: ${v}`), '')
    else lines.push(`${b.button.label}: ${b.button.href}`, '')
  }
  lines.push('--', ctx.company)
  if (ctx.whatsapp) lines.push(`WhatsApp ${ctx.whatsapp}`)
  if (ctx.contactEmail) lines.push(ctx.contactEmail)
  return lines.join('\n')
}

function build(
  subject: string,
  title: string,
  preheader: string,
  blocks: Block[],
  ctx: EmailContext,
): Email {
  return {
    subject,
    html: renderHtml(title, blocks, ctx, preheader),
    text: renderText(title, blocks, ctx),
  }
}

function totals(o: EmailOrder): [string, string][] {
  const rows: [string, string][] = [['Items', formatUsd(o.subtotalCents)]]
  if (o.discountCents > 0) rows.push(['Discount', formatUsd(-o.discountCents)])
  if (o.taxCents > 0) rows.push(['GCT on items', formatUsd(o.taxCents)])
  rows.push(['Delivery', formatUsd(o.deliveryFeeCents)], ['Total', formatUsd(o.totalCents)])
  return rows
}

const itemLine = (i: EmailOrder['items'][number]) =>
  `${i.quantity} × ${i.name}${i.size ? ` (${i.size})` : ''}`

const trackButton = (ctx: EmailContext, o: EmailOrder): Block => ({
  button: { label: 'Track this order', href: trackUrl(ctx, o) },
})

const deliverTo = (o: EmailOrder): [string, string] => [
  'Delivering to',
  `${o.recipientName}, ${o.community}, ${o.parish}`,
]

// ---------- sender emails ----------

function transferInstructions(o: EmailOrder, ctx: EmailContext): Email {
  const b = ctx.bank
  const rows: [string, string][] = [
    ['Amount', formatUsd(o.totalCents)],
    ['Reference', o.orderNo],
    ['Bank', b.bankName],
    ['Account name', b.accountName],
    ['Account number', b.accountNumber],
    ['Branch', b.branch],
    ['Account type', b.accountType],
    ['Currency', b.currency],
  ]
  const blocks: Block[] = [
    {
      p: `Hi ${firstName(o.senderName)}, thanks for your order for ${o.recipientName}. To finish it, send the bank transfer below. We start shopping as soon as the money lands in our account.`,
    },
    { rows: rows.filter(([, v]) => v) },
    {
      p: `Please use ${o.orderNo} as the reference so we can match your payment, and pay within ${ctx.hoursToPay} hours or the order may be cancelled.`,
    },
  ]
  if (b.notes) blocks.push({ note: b.notes })
  blocks.push(
    { rows: [deliverTo(o), ['Delivery day', day(o.deliveryDate)]] },
    trackButton(ctx, o),
    { note: 'Delivery times are estimates. We’ll email you at each step.' },
  )
  return build(
    `Order ${o.orderNo}: how to pay by bank transfer`,
    'Your order is saved. Here’s how to pay.',
    `Send ${formatUsd(o.totalCents)} with reference ${o.orderNo}.`,
    blocks,
    ctx,
  )
}

function paid(o: EmailOrder, ctx: EmailContext): Email {
  return build(
    `Payment received for order ${o.orderNo}`,
    `Thank you, ${firstName(o.senderName)}. Your order is paid.`,
    `We'll shop for ${o.recipientName} and deliver on ${day(o.deliveryDate)}.`,
    [
      {
        p: `We’ve received your payment of ${formatUsd(o.totalCents)}. A ShipEast driver will buy the items in Jamaica, photograph the till receipt, and take a photo at the door when they arrive.`,
      },
      { rows: [deliverTo(o), ['Delivery day', day(o.deliveryDate)], ['Order', o.orderNo]] },
      { list: o.items.map(itemLine) },
      { rows: totals(o) },
      trackButton(ctx, o),
      {
        note: 'Delivery times are estimates. We’ll email you when we’ve shopped and when we’re on the way.',
      },
    ],
    ctx,
  )
}

function shopped(o: EmailOrder, ctx: EmailContext): Email {
  const missing = o.items.filter((i) => i.outcome === 'missing')
  const swapped = o.items.filter((i) => i.outcome === 'substituted')
  const blocks: Block[] = [
    {
      p: `Hi ${firstName(o.senderName)}, we’ve finished shopping for ${o.recipientName}. The photo of the till receipt is on your tracking page.`,
    },
  ]
  if (o.receiptTotalCents != null)
    blocks.push({ rows: [['Till receipt', formatJmd(o.receiptTotalCents / 100)]] })
  if (swapped.length)
    blocks.push(
      { p: 'Bought instead:' },
      {
        list: swapped.map(
          (i) => `${itemLine(i)}${i.substituteNote ? `: ${i.substituteNote}` : ''}`,
        ),
      },
    )
  if (missing.length)
    blocks.push(
      { p: 'Not in stock, so not bought:' },
      { list: missing.map(itemLine) },
      { note: 'We’ll be in touch about anything we couldn’t buy.' },
    )
  if (!swapped.length && !missing.length) blocks.push({ p: 'We found everything on your list.' })
  blocks.push({ button: { label: 'See the receipt photo', href: photosUrl(ctx, o) } })
  return build(
    `We've shopped for order ${o.orderNo}`,
    'Your shopping is done.',
    'See the photo of the till receipt.',
    blocks,
    ctx,
  )
}

function onTheWay(o: EmailOrder, ctx: EmailContext): Email {
  return build(
    `Order ${o.orderNo} is on the way`,
    `On the way to ${o.recipientName}.`,
    `Your driver has set off for ${o.community}.`,
    [
      {
        p: `Your driver has set off with the shopping for ${o.recipientName} in ${o.community}, ${o.parish}. We’ll email you again with a photo at the door.`,
      },
      trackButton(ctx, o),
    ],
    ctx,
  )
}

function delivered(o: EmailOrder, ctx: EmailContext): Email {
  const who = o.receiverName || o.recipientName
  return build(
    `Delivered: order ${o.orderNo}`,
    `Delivered to ${who}.`,
    'See the photo at the door.',
    [
      {
        p: `Hi ${firstName(o.senderName)}, your order for ${o.recipientName} has been delivered and was received by ${who}. The photo at the door and the till receipt are on your tracking page.`,
      },
      { button: { label: 'See the photos', href: photosUrl(ctx, o) } },
      { p: 'Thank you for shopping with ShipEast.' },
    ],
    ctx,
  )
}

function failedDelivery(o: EmailOrder, ctx: EmailContext): Email {
  const blocks: Block[] = [
    {
      p: `Hi ${firstName(o.senderName)}, our driver couldn’t complete the delivery to ${o.recipientName} today.`,
    },
  ]
  if (o.failureReason) blocks.push({ rows: [['Reason', o.failureReason]] })
  blocks.push(
    {
      p: 'We’ll contact you to arrange another time. You can also reply to this email or message us on WhatsApp.',
    },
    trackButton(ctx, o),
  )
  return build(
    `We couldn't deliver order ${o.orderNo}`,
    'We couldn’t deliver your order yet.',
    'We will contact you to arrange another time.',
    blocks,
    ctx,
  )
}

function cancelled(o: EmailOrder, ctx: EmailContext): Email {
  const blocks: Block[] = [
    {
      p: `Hi ${firstName(o.senderName)}, order ${o.orderNo} for ${o.recipientName} has been cancelled.`,
    },
  ]
  if (o.failureReason) blocks.push({ rows: [['Reason', o.failureReason]] })
  blocks.push({
    p:
      o.paymentMethod === 'bank_transfer' && o.status === 'cancelled'
        ? 'If you already sent the money, we will refund it. Reply to this email if you have any questions.'
        : 'If you were charged, we will refund the payment. Reply to this email if you have any questions.',
  })
  return build(
    `Order ${o.orderNo} has been cancelled`,
    'Your order has been cancelled.',
    `Order ${o.orderNo} will not be delivered.`,
    blocks,
    ctx,
  )
}

function refunded(o: EmailOrder, ctx: EmailContext): Email {
  return build(
    `Refund sent for order ${o.orderNo}`,
    'Your refund has been sent.',
    `We've refunded order ${o.orderNo}.`,
    [
      {
        p: `Hi ${firstName(o.senderName)}, we’ve sent the refund for order ${o.orderNo}. Depending on your bank or PayPal, it can take a few days to show.`,
      },
      { note: 'Reply to this email if it hasn’t arrived within 10 business days.' },
    ],
    ctx,
  )
}

// ---------- emails to ShipEast ----------

function adminSummary(o: EmailOrder): [string, string][] {
  return [
    ['Order', o.orderNo],
    ['Total', formatUsd(o.totalCents)],
    ['Payment', o.paymentMethod === 'bank_transfer' ? 'Bank transfer' : 'PayPal'],
    ['Deliver to', `${o.recipientName}, ${o.community}, ${o.parish}`],
    ['Recipient phone', o.recipientPhone],
    ['Delivery day', day(o.deliveryDate)],
    ['Sender', `${o.senderName} (${o.senderEmail})`],
    ['Items', String(o.items.reduce((n, i) => n + i.quantity, 0))],
  ]
}

function adminTransferPlaced(o: EmailOrder, ctx: EmailContext): Email {
  return build(
    `New bank transfer order ${o.orderNo}: watch for ${formatUsd(o.totalCents)}`,
    `Bank transfer order ${o.orderNo}`,
    `Watch the account for ${formatUsd(o.totalCents)} with reference ${o.orderNo}.`,
    [
      {
        p: `A sender placed an order to pay by bank transfer. When ${formatUsd(o.totalCents)} arrives with reference ${o.orderNo}, confirm it in the admin panel to start the order.`,
      },
      { rows: adminSummary(o) },
      { button: { label: 'Open the order', href: adminUrl(ctx, o) } },
    ],
    ctx,
  )
}

function adminPaid(o: EmailOrder, ctx: EmailContext): Email {
  return build(
    `New paid order ${o.orderNo} for ${day(o.deliveryDate)}`,
    `New order to shop: ${o.orderNo}`,
    `${o.recipientName}, ${o.community}. Delivery ${day(o.deliveryDate)}.`,
    [
      { p: 'This order is paid and ready for you to confirm and shop.' },
      { rows: adminSummary(o) },
      { list: o.items.map(itemLine) },
      { button: { label: 'Open the order', href: adminUrl(ctx, o) } },
    ],
    ctx,
  )
}

export const TEMPLATES: Record<EmailKind, (o: EmailOrder, ctx: EmailContext) => Email> = {
  transfer_instructions: transferInstructions,
  paid,
  shopped,
  on_the_way: onTheWay,
  delivered,
  failed_delivery: failedDelivery,
  cancelled,
  refunded,
  admin_transfer_placed: adminTransferPlaced,
  admin_paid: adminPaid,
}

const PAID_STAGES = ['paid', 'confirmed', 'awaiting_driver', 'driver_assigned', 'shopping']

/**
 * Which emails an order should have had by the step it is at now. The caller sends each one
 * that hasn't been sent yet, so calling this after every change is safe.
 */
export function emailsFor(o: Pick<EmailOrder, 'status' | 'paymentMethod'>): {
  kind: EmailKind
  to: 'sender' | 'admin'
}[] {
  switch (o.status) {
    case 'awaiting_payment':
      return o.paymentMethod === 'bank_transfer'
        ? [
            { kind: 'transfer_instructions', to: 'sender' },
            { kind: 'admin_transfer_placed', to: 'admin' },
          ]
        : []
    case 'shopped':
      return [{ kind: 'shopped', to: 'sender' }]
    case 'out_for_delivery':
      return [{ kind: 'on_the_way', to: 'sender' }]
    case 'delivered':
      return [{ kind: 'delivered', to: 'sender' }]
    case 'failed_delivery':
      return [{ kind: 'failed_delivery', to: 'sender' }]
    case 'cancelled':
      return [{ kind: 'cancelled', to: 'sender' }]
    case 'refunded':
      return [{ kind: 'refunded', to: 'sender' }]
    default:
      return PAID_STAGES.includes(o.status)
        ? [
            { kind: 'paid', to: 'sender' },
            { kind: 'admin_paid', to: 'admin' },
          ]
        : []
  }
}
