import 'server-only'
import { z } from 'zod'

/**
 * Browser calls to the payment routes must come from our own pages: the Origin's host must be
 * the host the visitor asked for. Behind a proxy (Hostinger) `request.url` is the server's
 * internal address, so the Host and X-Forwarded-Host headers are what the visitor used. A
 * cross-site page can't set either, so this still stops other sites from calling these routes.
 */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return true
  let host: string
  try {
    host = new URL(origin).host.toLowerCase()
  } catch {
    return false
  }
  const first = (v: string | null) => v?.split(',')[0]?.trim().toLowerCase() || null
  const ours = [
    first(request.headers.get('x-forwarded-host')),
    first(request.headers.get('host')),
    new URL(request.url).host.toLowerCase(),
  ]
  if (process.env.NEXT_PUBLIC_SITE_URL) ours.push(new URL(process.env.NEXT_PUBLIC_SITE_URL).host)
  return ours.includes(host)
}

export async function readToken(request: Request): Promise<string | null> {
  const body = await request.json().catch(() => null)
  const parsed = z.object({ token: z.string().min(8).max(128) }).safeParse(body)
  return parsed.success ? parsed.data.token : null
}
