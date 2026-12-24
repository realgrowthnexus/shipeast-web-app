#!/usr/bin/env node
/**
 * Builds `public/catalogue/gibbo.json`: Gibbo Trading's Windward Road catalogue, shaped for
 * ShipEast (departments, aisles, products with J$ prices). The owner asked for it (December 24,
 * 2026) so Derion doesn't key 5,000 products by hand.
 *
 * Reads Gibbo's public WooCommerce Store API (robots.txt allows it; one request a second).
 * Names are cleaned (HTML entities, case-pack notes), the size is split out, and every
 * description is our own short line, not Gibbo's text. Prices stay in J$; the shop works out
 * USD from Derion's rate and markup. Photos stay on Gibbo's server (we link to them).
 *
 *   node scripts/gibbo-catalogue.mjs            # fetch and write
 *
 * Then load it into Supabase: docs/SQL-RUNBOOK.md, 0018.
 */
import { mkdir, writeFile } from 'node:fs/promises'

const SITE = 'https://windwardroad.gibbotrading.com'
const OUT = new URL('../public/catalogue/gibbo.json', import.meta.url)
const UA = 'Mozilla/5.0 (compatible; ShipEast catalogue import)'

/** Gibbo's top-level categories that become ShipEast departments, in shop order. */
const DEPARTMENTS = [
  [26, 'Cooking & Baking', 'Spices, seasonings, sauces, oils and everything for the Sunday pot.'],
  [31, 'Rice, Grains & Pasta', 'Rice, flour, sugar, cornmeal, pasta and dried peas.'],
  [530, 'Canned Goods', 'Mackerel, sardines, corned beef, beans and condensed milk.'],
  [30, 'Meat & Seafood', 'Chicken, beef, pork, fish and saltfish, kept cold to the door.'],
  [811, 'Dairy & Eggs', 'Cheese, milk, yogurt, butter and spreads.'],
  [812, 'Breads & Bakery', 'Bread, bulla, buns, cakes and wraps.'],
  [603, 'Breakfast & Cereals', 'Cereals, porridge and oats.'],
  [813, 'Frozen Foods', 'Fries, frozen fruit and vegetables, and ice cream.'],
  [561, 'Snacks & Sweets', 'Crackers, biscuits, chips, cookies and chocolate.'],
  [540, 'Beverages', 'Juices, malted drinks, tea, coffee, water and soft drinks.'],
  [29, 'Household & Cleaning', 'Laundry, cleaning, paper towels, bags and pest control.'],
  [573, 'Kitchen & Disposables', 'Foil, cups, plates, food containers and matches.'],
  [28, 'Health & Beauty', 'Hair, skin, bath and body, oral care and feminine care.'],
  [569, 'Pharmacy & First Aid', 'Cold and flu, pain relief, vitamins and first aid.'],
  [549, 'Baby & Child Care', 'Diapers, wipes, formula, baby food and baby care.'],
  [566, 'Pet Care', 'Dog and cat food, and pet health.'],
]

const ENTITIES = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' }
const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)

const slugify = (s) =>
  decode(s)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '')

const UNIT = '(?:fl\\.?\\s?oz|oz|ml|ltrs?|litres?|liters?|lbs?|kg|g|l|ct|pk|pack|pcs?|cl)'
const NUM = '\\d+(?:\\.\\d+)?'
const SIZE = new RegExp(
  `(^|[\\s(*,-])(${NUM}\\s?(?:x\\s?${NUM}\\s?)?${UNIT})(\\s?\\/\\s?${NUM}\\s?(?:${UNIT})?)?(?=$|[\\s),*])`,
  'i',
)
const UNIT_NAMES = {
  pk: 'pack',
  pc: 'piece',
  pcs: 'pieces',
  ltr: 'L',
  ltrs: 'L',
  l: 'L',
  lb: 'lb',
  lbs: 'lb',
}

function normaliseSize(raw) {
  const m = raw.match(new RegExp(`^(${NUM})\\s?(?:x\\s?(${NUM})\\s?)?(.+)$`, 'i'))
  if (!m) return raw
  const unitRaw = m[3]
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace('fl. oz', 'fl oz')
    .replace('fl.oz', 'fl oz')
  const unit =
    UNIT_NAMES[unitRaw] ??
    (unitRaw.startsWith('lit') ? 'L' : unitRaw === 'floz' ? 'fl oz' : unitRaw)
  return m[2] ? `${m[1]} x ${m[2]} ${unit}` : `${m[1]} ${unit}`
}

/** Clean name and size from Gibbo's product title. */
export function splitName(title) {
  let name = decode(title)
    .replace(/\(\s*\d+\s*\/\s*cs\s*\)/gi, ' ')
    .replace(/\b\d+\s*\/\s*cs\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  let size = ''
  // The first size is kept; a second one (the metric twin, "8oz 226g") is dropped from the name.
  for (let i = 0; i < 2; i++) {
    const m = name.match(SIZE)
    if (!m) break
    if (!size) size = normaliseSize(m[2].trim())
    name = (name.slice(0, m.index) + m[1] + name.slice(m.index + m[0].length))
      .replace(/\(\s*\)/g, ' ')
      .replace(/\s\*\s?/g, ' ')
  }
  name = name
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-,/*.]+|[\s\-,/*(]+$/g, '')
    .trim()
  return { name: name || decode(title).trim(), size }
}

/**
 * The product photo at about 300px (the size a card shows) from the image's srcset, else the
 * original. Gibbo's "picture coming soon" stand-ins count as no photo.
 */
function smallPhoto(image) {
  if (!image?.src || /placeholder|coming-soon/i.test(image.src)) return null
  const options = (image.srcset ?? '')
    .split(',')
    .map((part) => part.trim().split(/\s+/))
    .map(([url, w]) => ({ url, w: parseInt(w, 10) }))
    .filter((o) => o.url && o.w >= 280)
    .sort((a, b) => a.w - b.w)
  return options[0]?.url ?? image.src
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function getJson(path) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(SITE + path, { headers: { 'User-Agent': UA } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return { data: await res.json(), pages: Number(res.headers.get('x-wp-totalpages') ?? 1) }
    } catch (error) {
      if (attempt >= 4) throw error
      await sleep(5000 * attempt)
    }
  }
}

async function getAll(path) {
  const all = []
  for (let page = 1; ; page++) {
    const { data, pages } = await getJson(
      `${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`,
    )
    all.push(...data)
    process.stderr.write(`\r${path.split('?')[0]} page ${page}/${pages}   `)
    if (page >= pages) break
    await sleep(1000)
  }
  process.stderr.write('\n')
  return all
}

async function main() {
  const categories = await getAll('/wp-json/wc/store/v1/products/categories')
  const products = await getAll('/wp-json/wc/store/v1/products')
  const byId = new Map(categories.map((c) => [c.id, c]))
  const deptIds = new Map(DEPARTMENTS.map(([id], i) => [id, i]))

  /** The department and aisle (Gibbo's second level) of one category, or null. */
  const place = (catId) => {
    const chain = []
    for (let c = byId.get(catId); c; c = byId.get(c.parent)) chain.unshift(c)
    if (!chain.length || !deptIds.has(chain[0].id)) return null
    return {
      dept: DEPARTMENTS[deptIds.get(chain[0].id)],
      aisle: chain[1] ?? null,
      depth: chain.length,
    }
  }

  const slugs = new Set()
  const aisleCounts = new Map()
  const rows = []
  let skipped = 0
  for (const p of products) {
    const spot = (p.categories ?? [])
      .map((c) => place(c.id))
      .filter(Boolean)
      .sort((a, b) => b.depth - a.depth)[0]
    if (!spot) {
      skipped++
      continue
    }
    const { name, size } = splitName(p.name)
    const dept = `gibbo-${slugify(spot.dept[1])}`
    const aisle = spot.aisle ? slugify(spot.aisle.name) : null
    const aisleName = spot.aisle ? decode(spot.aisle.name).replace(/’/g, "'") : spot.dept[1]
    if (aisle) {
      const key = `${dept}|${aisle}`
      const entry = aisleCounts.get(key) ?? { dept, slug: aisle, name: aisleName, count: 0 }
      entry.count++
      aisleCounts.set(key, entry)
    }
    let slug = slugify(`${name} ${size}`) || `gibbo-${p.id}`
    for (let n = 2; slugs.has(slug); n++) slug = `${slugify(`${name} ${size}`)}-${n}`
    slugs.add(slug)
    const price = Number(p.prices?.price ?? 0) / 10 ** (p.prices?.currency_minor_unit ?? 2)
    const image = smallPhoto(p.images?.[0])
    rows.push({
      ref: String(p.id),
      slug,
      name,
      size,
      dept,
      aisle,
      jmd: Math.round(price),
      stock: Boolean(p.is_in_stock),
      img: image,
      url: p.permalink,
      desc:
        `${name}${size ? `, ${size}` : ''}, from the ${aisleName.toLowerCase()} shelf at Gibbo Trading on ` +
        'Windward Road, Kingston. Our shopper buys it on the day we deliver and sends you a photo of the till receipt.',
    })
  }

  const doc = {
    store: 'gibbo',
    source: SITE,
    fetchedAt: new Date().toISOString(),
    departments: DEPARTMENTS.map(([, name, description], i) => ({
      slug: `gibbo-${slugify(name)}`,
      name,
      description,
      sort: 100 + i,
    })),
    aisles: [...aisleCounts.values()]
      .sort(
        (a, b) => a.dept.localeCompare(b.dept) || b.count - a.count || a.name.localeCompare(b.name),
      )
      .map(({ dept, slug, name }, i, list) => ({
        dept,
        slug,
        name,
        sort: list.slice(0, i).filter((x) => x.dept === dept).length + 1,
      })),
    products: rows.sort((a, b) => a.name.localeCompare(b.name)),
  }
  await mkdir(new URL('.', OUT), { recursive: true })
  await writeFile(OUT, JSON.stringify(doc))
  console.log(
    `${rows.length} products (${rows.filter((r) => r.stock).length} in stock), ` +
      `${doc.departments.length} departments, ${doc.aisles.length} aisles; skipped ${skipped} ` +
      '(delivery fees and gift packs).',
  )
}

if (import.meta.url === `file://${process.argv[1]}`) await main()
