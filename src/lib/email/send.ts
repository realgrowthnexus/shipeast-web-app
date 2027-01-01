import 'server-only'
import type { Email } from './templates'

/**
 * Sends one email through whichever provider is set up in the environment:
 *
 * - Resend: `RESEND_API_KEY` (the sending domain must be verified in Resend).
 * - Any SMTP mailbox (Hostinger, Google Workspace, Zoho…): `SMTP_HOST`, `SMTP_USER`,
 *   `SMTP_PASS`, and optionally `SMTP_PORT` (465 = TLS, the default; 587 = STARTTLS).
 *
 * `EMAIL_FROM` sets the sender, e.g. `ShipEast Shop & Send <orders@shipeastja.com>`, and
 * `EMAIL_REPLY_TO` where replies go. With neither provider set, nothing is sent and the result
 * says so: orders never fail because of email.
 */

export type SendResult =
  | { status: 'sent'; id: string | null }
  | { status: 'skipped'; reason: string }
  | { status: 'failed'; error: string }

export function emailProvider(): 'resend' | 'smtp' | null {
  if (process.env.RESEND_API_KEY) return 'resend'
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) return 'smtp'
  return null
}

function fromAddress() {
  const from = process.env.EMAIL_FROM?.trim()
  if (from) return from
  const user = process.env.SMTP_USER?.trim()
  if (emailProvider() === 'smtp' && user) return `ShipEast Shop & Send <${user}>`
  return 'ShipEast Shop & Send <orders@shipeastja.com>'
}

/** Refuse anything that could smuggle extra headers or recipients. */
const SAFE_ADDRESS = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[a-z]{2,}$/i

export async function sendEmail(to: string, email: Email): Promise<SendResult> {
  const provider = emailProvider()
  if (!provider) return { status: 'skipped', reason: 'No email provider is set up.' }
  if (!SAFE_ADDRESS.test(to)) return { status: 'failed', error: 'Invalid recipient address.' }
  const replyTo = process.env.EMAIL_REPLY_TO?.trim() || undefined

  try {
    if (provider === 'resend') {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress(),
          to: [to],
          subject: email.subject,
          html: email.html,
          text: email.text,
          ...(replyTo ? { reply_to: replyTo } : {}),
        }),
        signal: AbortSignal.timeout(15_000),
      })
      const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string }
      if (!res.ok)
        return { status: 'failed', error: `Resend ${res.status}: ${body.message ?? ''}`.trim() }
      return { status: 'sent', id: body.id ?? null }
    }

    const { createTransport } = await import('nodemailer')
    const port = Number(process.env.SMTP_PORT) || 465
    const transport = createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 15_000,
      greetingTimeout: 15_000,
      socketTimeout: 20_000,
      disableFileAccess: true,
      disableUrlAccess: true,
    })
    const info = await transport.sendMail({
      from: fromAddress(),
      to,
      replyTo,
      subject: email.subject,
      html: email.html,
      text: email.text,
    })
    return { status: 'sent', id: info.messageId ?? null }
  } catch (error) {
    return { status: 'failed', error: error instanceof Error ? error.message : String(error) }
  }
}
