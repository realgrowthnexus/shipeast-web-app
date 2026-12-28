'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import { endDemoAdmin, getAdmin, startDemoAdmin } from '@/lib/admin/guard'
import {
  adminSignInSchema,
  areasSaveSchema,
  pricesBatchSchema,
  pricingSettingsSchema,
  zoneSchema,
} from '@/lib/admin/schemas'
import { saveAreas, savePrices, savePricing, saveZone } from '@/lib/admin/store'
import { loadSettings } from '@/lib/data/source'
import { isDemoMode } from '@/lib/env'
import { supabaseServer } from '@/lib/supabase/server'

/** Admin server actions. Each one checks the admin and validates its input again, here. */

export interface ActionResult {
  ok: boolean
  message: string
  /** Field errors by field name, for the form that sent it. */
  errors?: Record<string, string>
}

async function guard(): Promise<ActionResult | null> {
  return (await getAdmin()) ? null : { ok: false, message: 'Your session ended. Sign in again.' }
}

function firstIssues(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string> = {}
  for (const i of issues) {
    const key = i.path.map(String).join('.') || 'form'
    errors[key] ??= i.message
  }
  return errors
}

export async function adminSignIn(
  _prev: ActionResult | null,
  form: FormData,
): Promise<ActionResult> {
  const parsed = adminSignInSchema.safeParse({
    email: form.get('email'),
    password: form.get('password'),
  })
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Check the highlighted fields.',
      errors: firstIssues(parsed.error.issues),
    }
  }
  if (isDemoMode()) {
    await startDemoAdmin(parsed.data.email)
    redirect('/admin')
  }
  const supabase = await supabaseServer()
  const { error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error) {
    return {
      ok: false,
      message:
        error.status === 429
          ? 'Too many tries. Wait a few minutes, then try again.'
          : 'That email and password don’t match an admin account.',
    }
  }
  if (!(await getAdmin())) {
    await supabase.auth.signOut()
    return { ok: false, message: 'This account isn’t an admin. Ask the owner to give it access.' }
  }
  redirect('/admin')
}

export async function adminSignOut() {
  if (isDemoMode()) await endDemoAdmin()
  else await (await supabaseServer()).auth.signOut()
  redirect('/admin/signin')
}

/** Save the changed rows of the prices grid. */
export async function savePricesAction(rows: unknown): Promise<ActionResult> {
  const denied = await guard()
  if (denied) return denied
  const parsed = pricesBatchSchema.safeParse(rows)
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? 'Check the prices.',
      errors: firstIssues(parsed.error.issues),
    }
  }
  const settings = await loadSettings()
  try {
    const saved = await savePrices(parsed.data, {
      jmdPerUsd: settings.jmdPerUsd,
      markupPercent: settings.markupPercent,
    })
    updateTag('catalogue')
    if (saved < parsed.data.length) {
      return {
        ok: false,
        message: `Saved ${saved} of ${parsed.data.length}. The rest weren’t found or you lack access.`,
      }
    }
    return { ok: true, message: saved === 1 ? '1 price saved.' : `${saved} prices saved.` }
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Saving failed. Try again.' }
  }
}

/** Save the exchange rate and markup, and reprice the shop. */
export async function savePricingAction(
  _prev: ActionResult | null,
  form: FormData,
): Promise<ActionResult> {
  const denied = await guard()
  if (denied) return denied
  const parsed = pricingSettingsSchema.safeParse({
    jmdPerUsd: form.get('jmdPerUsd'),
    markupPercent: form.get('markupPercent'),
    taxPercent: form.get('taxPercent'),
    reprice: form.get('reprice') === 'on',
  })
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Check the highlighted fields.',
      errors: firstIssues(parsed.error.issues),
    }
  }
  try {
    const { jmdPerUsd, markupPercent, taxPercent, reprice } = parsed.data
    const n = await savePricing({ jmdPerUsd, markupPercent }, reprice, taxPercent)
    updateTag('settings')
    updateTag('catalogue')
    return {
      ok: true,
      message: reprice
        ? `Saved. ${n} products repriced at J$${jmdPerUsd} = USD$1, ${markupPercent}% markup. GCT at checkout: ${taxPercent}%.`
        : `Saved. Product prices were left as they are. GCT at checkout: ${taxPercent}%.`,
    }
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Saving failed. Try again.' }
  }
}

export async function saveZoneAction(
  _prev: ActionResult | null,
  form: FormData,
): Promise<ActionResult> {
  const denied = await guard()
  if (denied) return denied
  const parsed = zoneSchema.safeParse({
    id: form.get('id'),
    active: form.get('active') === 'on',
    feeUsd: form.get('feeUsd'),
    minOrderUsd: form.get('minOrderUsd'),
    cutoffTime: form.get('cutoffTime'),
  })
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Check the highlighted fields.',
      errors: firstIssues(parsed.error.issues),
    }
  }
  try {
    await saveZone(parsed.data)
    updateTag('zones')
    return { ok: true, message: 'Saved.' }
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Saving failed. Try again.' }
  }
}

/** Save a parish's communities and their J$ delivery fees. */
export async function saveAreasAction(input: unknown): Promise<ActionResult> {
  const denied = await guard()
  if (denied) return denied
  const parsed = areasSaveSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? 'Check the communities.' }
  }
  try {
    const saved = await saveAreas(parsed.data.zoneId, parsed.data.rows)
    updateTag('zones')
    if (saved < parsed.data.rows.length) {
      return {
        ok: false,
        message: `Saved ${saved} of ${parsed.data.rows.length}. The rest weren’t found or you lack access.`,
      }
    }
    return { ok: true, message: saved === 1 ? '1 community saved.' : `${saved} communities saved.` }
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Saving failed. Try again.' }
  }
}

/** Mark a contact message handled (or not). Written with the admin's own session, so RLS checks it. */
export async function setMessageHandledAction(form: FormData): Promise<void> {
  if (!(await getAdmin())) redirect('/admin/signin')
  const id = String(form.get('id') ?? '')
  const handled = form.get('handled') === 'true'
  if (!/^[0-9a-f-]{36}$/i.test(id) || isDemoMode()) return
  const supabase = await supabaseServer()
  const { error } = await supabase.from('contact_messages').update({ handled }).eq('id', id)
  if (error) throw new Error('The message could not be updated. Try again.')
  revalidatePath('/admin/messages')
}
