import type { MetadataRoute } from 'next'
import { getProducts } from '@/lib/data/catalogue'
import { LEGAL_SLUGS } from '@/lib/data/legal'
import { getBaskets, getCategories, getSettings } from '@/lib/data/site'
import { POSTS } from '@/lib/blog/posts'
import { STORE_ORDER } from '@/lib/stores'
import { site } from '@/lib/site'

/** Guide pages and how much each matters to a sender searching (docs/seo/PLAN.md §5). */
const pages: [string, number][] = [
  ['', 1],
  ['/shop', 0.9],
  ['/baskets', 0.8],
  ['/how-it-works', 0.8],
  ['/delivery', 0.8],
  ['/gifts', 0.7],
  ['/monthly', 0.6],
  ['/faq', 0.7],
  ['/about', 0.6],
  ['/blog', 0.7],
  ['/contact', 0.5],
  ['/track', 0.4],
  ['/photo-credits', 0.1],
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, categories, products, baskets] = await Promise.all([
    getSettings(),
    getCategories(),
    getProducts(),
    getBaskets(),
  ])
  const entry = (
    path: string,
    priority: number,
    changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly',
    lastModified?: string,
  ) => ({
    url: `${site.url}${path}`,
    changeFrequency,
    priority,
    ...(lastModified ? { lastModified } : {}),
  })
  return [
    ...pages.map(([path, priority]) => entry(path, priority, 'weekly')),
    ...POSTS.map((p) => entry(`/blog/${p.slug}`, 0.7, 'monthly', p.updated ?? p.published)),
    ...(settings.features.item_requests ? [entry('/request', 0.5, 'weekly')] : []),
    ...STORE_ORDER.map((store) => entry(`/shop/${store}`, 0.8, 'daily')),
    ...categories.map((c) => entry(`/shop/${c.slug}`, 0.8, 'daily')),
    ...products.map((p) => entry(`/product/${p.slug}`, 0.6, 'daily')),
    ...baskets.map(({ basket }) => entry(`/baskets/${basket.slug}`, 0.7, 'weekly')),
    ...LEGAL_SLUGS.map((slug) => entry(`/legal/${slug}`, 0.3, 'yearly')),
  ]
}
