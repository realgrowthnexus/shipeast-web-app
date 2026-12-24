// Copies store photos into ShipEast's own `products` bucket (migration 0018).
//
// Gibbo Trading's server refuses its photos when another site shows them, so each product
// photo is downloaded once, here, and served from Supabase Storage after that. Each call claims
// small batches (`claim_store_photos`, so parallel calls never overlap) and works for about two
// minutes, one photo at a time, then reports what is left. Call it again until `left` is 0.
//
// Deploy with JWT checks off; a call must carry `x-import-token` matching the function's
// IMPORT_TOKEN secret. Delete the function and the secret once the photos are copied.

import { createClient } from 'npm:@supabase/supabase-js@2'

const BUDGET_MS = 120_000
const BATCH = 20
const TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

Deno.serve(async (req) => {
  const token = Deno.env.get('IMPORT_TOKEN')
  if (!token || req.headers.get('x-import-token') !== token)
    return new Response('Not allowed', { status: 401 })

  const started = Date.now()
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  let copied = 0
  let failed = 0

  while (Date.now() - started < BUDGET_MS) {
    const { data: rows, error } = await db.rpc('claim_store_photos', { batch: BATCH })
    if (error) return Response.json({ error: error.message }, { status: 500 })
    if (!rows?.length) break
    for (const row of rows as { id: string; store: string; source_ref: string; source_image_url: string }[]) {
      try {
        const res = await fetch(row.source_image_url, {
          headers: { 'User-Agent': 'ShipEast catalogue import' },
        })
        const type = (res.headers.get('content-type') ?? '').split(';')[0].trim()
        if (!res.ok || !TYPES[type]) throw new Error(`HTTP ${res.status} ${type}`)
        const body = new Uint8Array(await res.arrayBuffer())
        const path = `${row.store}/${row.source_ref}.${TYPES[type]}`
        const up = await db.storage.from('products').upload(path, body, {
          contentType: type,
          upsert: true,
          cacheControl: '31536000',
        })
        if (up.error) throw new Error(up.error.message)
        await db.from('products').update({ image_path: path }).eq('id', row.id)
        copied++
      } catch (e) {
        // A photo that can't be fetched is dropped, so the card shows the department mark.
        console.error(row.source_ref, String(e))
        await db
          .from('products')
          .update({ source_image_url: null, image_copy_started_at: null })
          .eq('id', row.id)
        failed++
      }
    }
  }

  const { count } = await db
    .from('products')
    .select('id', { count: 'exact', head: true })
    .is('image_path', null)
    .not('source_image_url', 'is', null)
  return Response.json({ copied, failed, left: count ?? 0, ms: Date.now() - started })
})
