import 'server-only'
import { supabaseAdmin } from '@/lib/supabase/admin'

/**
 * Messages from the contact form. Saved with the service client (visitors are signed out), read
 * in the admin panel. A flood guard stops one address, or a burst of bots, from filling the inbox.
 */

export interface ContactMessage {
  id: string
  name: string
  email: string
  topic: string
  orderNo: string | null
  message: string
  handled: boolean
  createdAt: string
}

export interface NewContactMessage {
  name: string
  email: string
  topic: string
  orderNo?: string
  message: string
}

/** Per sender: 3 messages in 10 minutes. Site-wide: 60 in 10 minutes. */
export const CONTACT_LIMITS = { perSender: 3, overall: 60, windowMinutes: 10 } as const

export type SaveResult = 'saved' | 'too_many'

export async function saveContactMessage(input: NewContactMessage): Promise<SaveResult> {
  const db = supabaseAdmin()
  const since = new Date(Date.now() - CONTACT_LIMITS.windowMinutes * 60_000).toISOString()
  const email = input.email.trim().toLowerCase()
  const [mine, all] = await Promise.all([
    db
      .from('contact_messages')
      .select('id', { count: 'exact', head: true })
      .eq('email', email)
      .gte('created_at', since),
    db
      .from('contact_messages')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', since),
  ])
  if (mine.error || all.error) throw new Error('The inbox could not be checked.')
  if ((mine.count ?? 0) >= CONTACT_LIMITS.perSender || (all.count ?? 0) >= CONTACT_LIMITS.overall)
    return 'too_many'

  const { error } = await db.from('contact_messages').insert({
    name: input.name,
    email,
    topic: input.topic,
    order_no: input.orderNo ? input.orderNo.toUpperCase() : null,
    message: input.message,
  })
  if (error) throw new Error('The message could not be saved.')
  return 'saved'
}

/** Newest first. Callers check `requireAdmin()` first. */
export async function listContactMessages(limit = 200): Promise<ContactMessage[]> {
  const { data, error } = await supabaseAdmin()
    .from('contact_messages')
    .select('id, name, email, topic, order_no, message, handled, created_at')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw new Error(`Messages could not be loaded: ${error.message}`)
  return (data ?? []).map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    topic: m.topic,
    orderNo: m.order_no,
    message: m.message,
    handled: m.handled,
    createdAt: m.created_at,
  }))
}
