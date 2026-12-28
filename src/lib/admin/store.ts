import 'server-only'
import * as demo from '@/lib/demo'
import { isDemoMode } from '@/lib/env'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { supabaseServer } from '@/lib/supabase/server'
import type { DeliveryArea, DeliveryZone, Product } from '@/lib/types'
import { type PricingRules, usdCentsFromJmd } from './pricing'
import type { AreaInput, ProductPriceInput, ZoneInput } from './schemas'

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
  // Supabase returns at most 1,000 rows a request; the shop has 5,000+ products.
  const data: Record<string, unknown>[] = []
  for (let from = 0; ; from += 1000) {
    const { data: batch, error } = await supabaseAdmin()
      .from('products')
      .select('*, categories(name)')
      .order('name')
      .order('id')
      .range(from, from + 999)
    if (error) throw new Error(`Products could not be loaded: ${error.message}`)
    data.push(...(batch ?? []))
    if ((batch ?? []).length < 1000) break
  }
  return data.map((p) => ({
    id: p.id as string,
    slug: p.slug as string,
    name: p.name as string,
    size: p.size as string,
    description: p.description as string,
    categoryId: p.category_id as string,
    categoryName: (p.categories as { name: string } | null)?.name ?? '',
    priceCents: p.price_cents as number,
    priceJmd: (p.price_jmd as number | null) ?? null,
    status: p.status as Product['status'],
    imagePath: (p.image_path as string | null) ?? null,
    priceCheckedAt: p.price_checked_at as string,
    featured: p.featured as boolean,
    aisleId: (p.aisle_id as string | null) ?? null,
    store: (p.store as Product['store'] | undefined) ?? 'pricesmart',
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
export async function savePricing(
  rules: PricingRules,
  reprice: boolean,
  taxPercent: number,
): Promise<number> {
  if (isDemoMode()) {
    demo.settings.jmdPerUsd = rules.jmdPerUsd
    demo.settings.markupPercent = rules.markupPercent
    demo.settings.taxPercent = taxPercent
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
    // GCT on goods at checkout; the database's create_order reads the same row.
    { key: 'tax', value: { percent: taxPercent } },
  ])
  if (error) throw new Error(`Saving the rate failed: ${error.message}`)
  if (!reprice) return 0

  // One statement in the database (0018); before 0018 runs, a request per product.
  const rpc = await db.rpc('reprice_products', {
    jmd_per_usd: rules.jmdPerUsd,
    markup_percent: rules.markupPercent,
  })
  if (!rpc.error) return Number(rpc.data) || 0
  if (rpc.error.code !== 'PGRST202') throw new Error(`Repricing failed: ${rpc.error.message}`)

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
  // The communities table arrives with migration 0017; until then every parish has none.
  const { data: areaRows } = await supabaseAdmin()
    .from('delivery_areas')
    .select('id, zone_id, name, fee_jmd, active, sort')
    .order('sort')
    .order('name')
  const areas: DeliveryArea[] = (areaRows ?? []).map((a) => ({
    id: a.id,
    zoneId: a.zone_id,
    name: a.name,
    feeJmd: a.fee_jmd,
    active: a.active,
    sort: a.sort,
  }))
  return (data ?? []).map((z) => ({
    id: z.id,
    parish: z.parish,
    active: z.active,
    feeCents: z.fee_cents,
    speed: z.speed,
    cutoffTime: String(z.cutoff_time).slice(0, 5),
    minOrderCents: z.min_order_cents,
    sort: z.sort,
    areas: areas.filter((a) => a.zoneId === z.id),
  }))
}

/**
 * Saves one parish's communities: changed rows update, rows without an id are added at the
 * end. Returns how many rows were saved.
 */
export async function saveAreas(zoneId: string, rows: AreaInput[]): Promise<number> {
  if (isDemoMode()) {
    const zone = demo.zones.find((z) => z.id === zoneId)
    if (!zone) return 0
    // The database's unique (zone, name) rule, for the preview site.
    for (const row of rows) {
      const clash = zone.areas.find(
        (a) => a.id !== row.id && a.name.toLowerCase() === row.name.toLowerCase(),
      )
      if (clash) throw new Error(`There is already a community called ${clash.name}.`)
    }
    let n = 0
    for (const row of rows) {
      const existing = row.id ? zone.areas.find((a) => a.id === row.id) : undefined
      if (existing) {
        Object.assign(existing, { name: row.name, feeJmd: row.feeJmd, active: row.active })
        n++
      } else if (!row.id) {
        zone.areas.push({
          id: `area-${zone.id}-${Date.now()}-${n}`,
          zoneId,
          name: row.name,
          feeJmd: row.feeJmd,
          active: row.active,
          sort: zone.areas.length + 1,
        })
        n++
      }
    }
    return n
  }

  const db = await supabaseServer()
  const { data: last } = await supabaseAdmin()
    .from('delivery_areas')
    .select('sort')
    .eq('zone_id', zoneId)
    .order('sort', { ascending: false })
    .limit(1)
  let sort = last?.[0]?.sort ?? 0
  let saved = 0
  for (const row of rows) {
    const values = { name: row.name, fee_jmd: row.feeJmd, active: row.active }
    const { data, error } = row.id
      ? await db
          .from('delivery_areas')
          .update(values)
          .eq('id', row.id)
          .eq('zone_id', zoneId)
          .select('id')
      : await db
          .from('delivery_areas')
          .insert({ ...values, zone_id: zoneId, sort: ++sort })
          .select('id')
    if (error) {
      throw new Error(
        error.code === '23505'
          ? `There is already a community called ${row.name}.`
          : `Saving ${row.name} failed: ${error.message}`,
      )
    }
    saved += data?.length ?? 0
  }
  return saved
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
