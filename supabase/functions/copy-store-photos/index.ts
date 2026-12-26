// Stores store photos in ShipEast's own `products` bucket (migration 0018).
//
// Gibbo Trading's server refuses its photos when another site shows them, and its Cloudflare
// refuses requests from Supabase's servers, so the photos are fetched once by
// `scripts/upload-store-photos.mjs` (one at a time, honest user agent) and posted here. This
// function only checks the call and stores the bytes: one photo per request, body = the image,
// headers `x-import-token`, `x-store`, `x-ref` and `content-type`.
//
// Deploy with JWT checks off; `x-import-token` must match the one-off token in
// `private.photo_import_token` (checked by `check_photo_import_token`, service role only).
// Delete the function, the token table and the check once the photos are copied.

import { createClient } from 'npm:@supabase/supabase-js@2'

const MAX_BYTES = 5 * 1024 * 1024
const TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 })
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const token = req.headers.get('x-import-token') ?? ''
  const { data: allowed } = token
    ? await db.rpc('check_photo_import_token', { t: token })
    : { data: false }
  if (allowed !== true) return new Response('Not allowed', { status: 401 })

  const store = req.headers.get('x-store') ?? ''
  const ref = req.headers.get('x-ref') ?? ''
  const type = (req.headers.get('content-type') ?? '').split(';')[0].trim()
  if (store !== 'gibbo' || !/^[A-Za-z0-9_-]{1,64}$/.test(ref) || !TYPES[type])
    return Response.json({ error: 'bad store, ref or type' }, { status: 400 })

  const { data: product } = await db
    .from('products')
    .select('id')
    .eq('store', store)
    .eq('source_ref', ref)
    .maybeSingle()
  if (!product) return Response.json({ error: 'no such product' }, { status: 404 })

  const body = new Uint8Array(await req.arrayBuffer())
  if (!body.length || body.length > MAX_BYTES)
    return Response.json({ error: 'empty or too big' }, { status: 413 })

  const path = `${store}/${ref}.${TYPES[type]}`
  const up = await db.storage.from('products').upload(path, body, {
    contentType: type,
    upsert: true,
    cacheControl: '31536000',
  })
  if (up.error) return Response.json({ error: up.error.message }, { status: 500 })
  const { error } = await db
    .from('products')
    .update({ image_path: path, image_copy_started_at: null })
    .eq('id', product.id)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ path })
})
