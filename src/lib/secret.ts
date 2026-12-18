import 'server-only'
import { createHmac } from 'node:crypto'
import { isDemoMode } from '@/lib/env'

/**
 * Key for signing cookies (basket, demo orders). Required once the site is live.
 *
 * Order of preference:
 * 1. `BASKET_SECRET` (32+ characters), the intended setting.
 * 2. A key derived from `SUPABASE_SERVICE_ROLE_KEY`, so a live site that is missing
 *    `BASKET_SECRET` keeps its basket and checkout working instead of crashing. The derived key
 *    is a one-way HMAC, so the service key itself never leaves the server.
 * 3. A fixed key in demo mode and development only.
 */
export function cookieSecret(): string {
  const value = process.env.BASKET_SECRET
  if (value && value.length >= 32) return value
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (serviceKey && serviceKey.length >= 32) {
    return createHmac('sha256', serviceKey).update('shipeast-basket-cookie-v1').digest('base64url')
  }
  if (isDemoMode() || process.env.NODE_ENV !== 'production') {
    return 'demo-only-basket-secret-not-for-production'
  }
  throw new Error('BASKET_SECRET must be set (32+ characters) once the site is live.')
}
