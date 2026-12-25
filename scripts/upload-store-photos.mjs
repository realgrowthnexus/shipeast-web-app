// Copies Gibbo Trading's product photos into ShipEast's storage (migration 0018).
//
// Reads public/catalogue/gibbo.json, fetches each photo from Gibbo with an honest user agent,
// two at a time with a pause between requests, and posts the bytes to the
// `copy-store-photos` Edge Function, which stores them and sets the product's image_path.
//
//   IMPORT_TOKEN=... SUPABASE_URL=https://<project>.supabase.co node scripts/upload-store-photos.mjs [done.txt]
//
// The optional file lists refs already done (one per line) so a stopped run can resume.

import { readFileSync, appendFileSync, existsSync } from 'node:fs'

const token = process.env.IMPORT_TOKEN
const base = process.env.SUPABASE_URL
if (!token || !base) throw new Error('Set IMPORT_TOKEN and SUPABASE_URL')
const doneFile = process.argv[2]
const done = new Set(
  doneFile && existsSync(doneFile) ? readFileSync(doneFile, 'utf8').split('\n').filter(Boolean) : [],
)

const doc = JSON.parse(readFileSync(new URL('../public/catalogue/gibbo.json', import.meta.url)))
const todo = doc.products.filter((p) => p.img && !done.has(String(p.ref)))
const UA = 'ShipEast catalogue import (shipeastja.com)'
const PAUSE_MS = 400
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let copied = 0
let failed = 0
async function one(p) {
  try {
    const res = await fetch(p.img, { headers: { 'User-Agent': UA } })
    const type = (res.headers.get('content-type') ?? '').split(';')[0].trim()
    if (!res.ok || !type.startsWith('image/')) throw new Error(`fetch ${res.status} ${type}`)
    const body = Buffer.from(await res.arrayBuffer())
    const up = await fetch(`${base}/functions/v1/copy-store-photos`, {
      method: 'POST',
      headers: { 'x-import-token': token, 'x-store': 'gibbo', 'x-ref': String(p.ref), 'content-type': type },
      body,
    })
    if (!up.ok) throw new Error(`store ${up.status} ${await up.text()}`)
    copied++
    if (doneFile) appendFileSync(doneFile, `${p.ref}\n`)
  } catch (e) {
    failed++
    console.error(p.ref, String(e))
  }
}

let i = 0
async function worker() {
  while (i < todo.length) {
    const p = todo[i++]
    await one(p)
    await sleep(PAUSE_MS)
  }
}
const timer = setInterval(
  () => console.log(`${new Date().toISOString()} copied ${copied}, failed ${failed}, of ${todo.length}`),
  60_000,
)
await Promise.all([worker(), worker()])
clearInterval(timer)
console.log(`done: copied ${copied}, failed ${failed}, of ${todo.length}`)
