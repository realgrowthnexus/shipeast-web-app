import 'server-only'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { cache } from 'react'
import { getAccount } from '@/lib/auth/session'
import { isDemoMode } from '@/lib/env'
import { cookieSecret } from '@/lib/secret'
import { signJson, verifyJson } from '@/lib/signed'

/**
 * Who may use the admin panel. Live: a Supabase user whose profile role is `admin` (set by
 * SQL, see docs/SQL-RUNBOOK.md); row-level security checks the same role again on every write.
 * Preview site (no Supabase): a signed cookie, so the panel can be tried and screenshotted.
 */

export interface AdminUser {
  email: string
  name: string
  /** Preview site: changes live in memory only and reset when the server restarts. */
  preview: boolean
}

export const DEMO_ADMIN_COOKIE = 'se_demo_admin'
const EIGHT_HOURS = 60 * 60 * 8

export const getAdmin = cache(async (): Promise<AdminUser | null> => {
  // Admin pages are always rendered per request (they read the session and the clock).
  await connection()
  if (isDemoMode()) {
    const value = (await cookies()).get(DEMO_ADMIN_COOKIE)?.value
    const session = verifyJson(value, cookieSecret()) as { email?: string } | null
    return session?.email ? { email: session.email, name: 'Preview admin', preview: true } : null
  }
  const account = await getAccount()
  if (!account || account.role !== 'admin') return null
  return { email: account.email, name: account.fullName, preview: false }
})

/** The signed-in admin; anyone else goes to the admin sign-in page. */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdmin()
  if (!admin) redirect('/admin/signin')
  return admin
}

export async function startDemoAdmin(email: string) {
  if (!isDemoMode()) throw new Error('Preview sign-in only works without Supabase.')
  ;(await cookies()).set(DEMO_ADMIN_COOKIE, signJson({ email }, cookieSecret()), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: EIGHT_HOURS,
  })
}

export async function endDemoAdmin() {
  ;(await cookies()).delete(DEMO_ADMIN_COOKIE)
}
