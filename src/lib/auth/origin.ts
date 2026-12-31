import 'server-only'
import { headers } from 'next/headers'
import { site } from '@/lib/site'

/**
 * This site's address, for the links in sign-up, reset and email-change emails, and for the
 * redirects after them. `NEXT_PUBLIC_SITE_URL` (or Vercel production) pins it; otherwise it is
 * the address the visitor used, as the proxy forwards it. Never `request.url`: behind a proxy
 * (Hostinger) that is the server's internal address, such as https://0.0.0.0:3000.
 */
export async function siteOrigin(): Promise<string> {
  if (process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_ENV === 'production') return site.url
  const h = await headers()
  const host = h.get('x-forwarded-host') ?? h.get('host')
  const proto = h.get('x-forwarded-proto') ?? 'http'
  return host ? `${proto}://${host}` : site.url
}

/** Link that lands on /auth/confirm, then goes on to `next`. */
export async function confirmLink(next: string): Promise<string> {
  return `${await siteOrigin()}/auth/confirm?next=${encodeURIComponent(next)}`
}
