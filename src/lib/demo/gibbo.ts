import doc from '../../../public/catalogue/gibbo.json'
import type { Aisle, Category, Product } from '@/lib/types'
import { DEMO_JMD_PER_USD } from './client-products'

/**
 * Gibbo Trading's Windward Road catalogue (`scripts/gibbo-catalogue.mjs` builds the JSON; the
 * live database loads the same file, docs/SQL-RUNBOOK.md 0018). Real names, sizes, J$ prices
 * and stock from Gibbo's site; the descriptions are ours.
 */

export interface StoreCatalogueDoc {
  store: 'gibbo'
  source: string
  fetchedAt: string
  departments: { slug: string; name: string; description: string; sort: number }[]
  aisles: { dept: string; slug: string; name: string; sort: number }[]
  products: {
    ref: string
    slug: string
    name: string
    size: string
    dept: string
    aisle: string | null
    jmd: number
    stock: boolean
    img: string | null
    url: string
    desc: string
  }[]
}

const gibbo = doc as StoreCatalogueDoc

const categoryId = (slug: string) => `cat-${slug}`
const aisleId = (dept: string, slug: string) => `ais-${dept}-${slug}`

export const gibboCategories: Category[] = gibbo.departments.map((d) => ({
  id: categoryId(d.slug),
  slug: d.slug,
  name: d.name,
  description: d.description,
  sort: d.sort,
  store: 'gibbo',
}))

export const gibboAisles: Aisle[] = gibbo.aisles.map((a) => ({
  id: aisleId(a.dept, a.slug),
  slug: a.slug,
  name: a.name,
  categoryId: categoryId(a.dept),
  sort: a.sort,
}))

/** `taken`: slugs already used by the other store; a clash gets `-gibbo`, as in the import. */
export function gibboProducts(taken: Set<string>): Product[] {
  return gibbo.products.map((p) => ({
    id: `prd-gibbo-${p.ref}`,
    slug: taken.has(p.slug) ? `${p.slug}-gibbo` : p.slug,
    name: p.name,
    size: p.size,
    description: p.desc,
    categoryId: categoryId(p.dept),
    priceCents: Math.round((p.jmd / DEMO_JMD_PER_USD) * 100),
    priceJmd: p.jmd,
    status: p.stock ? 'visible' : 'out_of_stock',
    // Gibbo's server refuses photos shown on other sites. The live shop serves copies from its
    // own storage (0018); the preview has no storage, so it shows the department mark.
    imagePath: null,
    priceCheckedAt: gibbo.fetchedAt,
    featured: false,
    aisleId: p.aisle ? aisleId(p.dept, p.aisle) : null,
    store: 'gibbo',
  }))
}
