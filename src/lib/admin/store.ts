import 'server-only'
import * as demo from '@/lib/demo'
import { isDemoMode } from '@/lib/env'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { supabaseServer } from '@/lib/supabase/server'
import type { DeliveryZone, Product } from '@/lib/types'
import { type PricingRules, usdCentsFromJmd } from './pricing'
import type { ProductPriceInput, ZoneInput } from './schemas'

/**
 * Reads and writes for the admin panel. Callers check `requireAdmin()` first.
 *
 * Live: reads use the service client (it sees hidden products too); writes use the signed-in
 * admin's own session, so row-level security (`is_admin()`) checks every change again.
 * Preview site: the demo catalogue is changed in memory, so the panel can be tried end to end;
 * changes reset when the server restarts.
 */

export interface AdminProduct extends Product {
  categoryName: string
}

export async function listAdminProducts(): Promise<AdminProduct[]> {
  if (isDemoMode()) {
    const names = new Map(demo.categories.map((c) => [c.id, c.name]))
    return demo.products
      .map((p) => ({ ...p, categoryName: names.get(p.categoryId) ?? '' }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }
  const { data, error } = await supabaseAdmin()
    .from('products')
    .select(
      'id, slug, name, size, description, category_id, price_cents, price_jmd, status, image_path, price_checked_at, featured, aisle_id, categories(name)',
    )
    .order('name')
  if (error) throw new Error(`Products could not be loaded: ${error.message}`)
  return (data ?? []).map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    size: p.size,
    description: p.description,
    categoryId: p.category_id,
    categoryName: (p.categories as unknown as { name: string } | null)?.name ?? '',
    priceCents: p.price_cents,
    priceJmd: p.price_jmd,
    status: p.status,
    imagePath: p.image_path,
    priceCheckedAt: p.price_checked_at,
    featured: p.featured,
    aisleId: p.aisle_id,
  }))
}

/** Save J$ prices and stock for changed rows; the USD price is worked out on the server. */
export async function savePrices(rows: ProductPriceInput[], rules: PricingRules): Promise<number> {
  const now = new Date().toISOString()
  if (isDemoMode()) {
    for (const row of rows) {
      const p = demo.products.find((x) => x.id === row.id)
      if (!p) continue
      p.priceJmd = row.priceJmd
      p.priceCents = usdCentsFromJmd(row.priceJmd, rules)
      p.status = row.status
      if (row.checked) p.priceCheckedAt = now
    }
    return rows.length
  }
  const db = await supabaseServer()
  let saved = 0
  for (const row of rows) {
    const { error, count } = await db
      .from('products')
      .update(
        {
          price_jmd: row.priceJmd,
          price_cents: usdCentsFromJmd(row.priceJmd, rules),
          status: row.status,
          ...(row.checked ? { price_checked_at: now, price_flagged: false } : {}),
        },
        { count: 'exact' },
      )
      .eq('id', row.id)
    if (error) throw new Error(`Saving failed: ${error.message}`)
    saved += count ?? 0
  }
  return saved
}

/** Save the exchange rate and markup; optionally reprice every product that has a J$ price. */
export async function savePricing(rules: PricingRules, reprice: boolean): Promise<number> {
  if (isDemoMode()) {
    demo.settings.jmdPerUsd = rules.jmdPerUsd
    demo.settings.markupPercent = rules.markupPercent
    if (!reprice) return 0
    let n = 0
    for (const p of demo.products) {
      if (p.priceJmd == null) continue
      p.priceCents = usdCentsFromJmd(p.priceJmd, rules)
      n++
    }
    return n
  }
  const db = await supabaseServer()
  const { error } = await db.from('settings').upsert([
    { key: 'exchange_rate', value: { jmd_per_usd: rules.jmdPerUsd } },
    { key: 'pricing', value: { markup_percent: rules.markupPercent } },
  ])
  if (error) throw new Error(`Saving the rate failed: ${error.message}`)
  if (!reprice) return 0

  const { data, error: readError } = await db
    .from('products')
    .select('id, price_jmd')
    .not('price_jmd', 'is', null)
  if (readError) throw new Error(`Repricing failed: ${readError.message}`)
  for (const p of data ?? []) {
    const { error: e } = await db
      .from('products')
      .update({ price_cents: usdCentsFromJmd(p.price_jmd as number, rules) })
      .eq('id', p.id)
    if (e) throw new Error(`Repricing failed: ${e.message}`)
  }
  return data?.length ?? 0
}

export async function listAdminZones(): Promise<DeliveryZone[]> {
  if (isDemoMode()) return [...demo.zones].sort((a, b) => a.sort - b.sort)
  const { data, error } = await supabaseAdmin().from('delivery_zones').select('*').order('sort')
  if (error) throw new Error(`Zones could not be loaded: ${error.message}`)
  return (data ?? []).map((z) => ({
    id: z.id,
    parish: z.parish,
    active: z.active,
    feeCents: z.fee_cents,
    speed: z.speed,
    cutoffTime: String(z.cutoff_time).slice(0, 5),
    minOrderCents: z.min_order_cents,
    sort: z.sort,
  }))
}

export async function saveZone(input: ZoneInput): Promise<void> {
  const patch = {
    active: input.active,
    feeCents: Math.round(input.feeUsd * 100),
    minOrderCents: Math.round(input.minOrderUsd * 100),
    cutoffTime: input.cutoffTime,
  }
  if (isDemoMode()) {
    const z = demo.zones.find((x) => x.id === input.id)
    if (z) Object.assign(z, patch)
    return
  }
  const db = await supabaseServer()
  const { error } = await db
    .from('delivery_zones')
    .update({
      active: patch.active,
      fee_cents: patch.feeCents,
      min_order_cents: patch.minOrderCents,
      cutoff_time: patch.cutoffTime,
    })
    .eq('id', input.id)
  if (error) throw new Error(`Saving the zone failed: ${error.message}`)
}
