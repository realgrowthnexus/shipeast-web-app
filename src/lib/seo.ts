import type { Metadata } from 'next'
import { site } from '@/lib/site'

/**
 * One page's search and share metadata (docs/seo/PLAN.md): a keyword-led title (the layout adds
 * "| ShipEast"), a description of 140-160 characters that answers the query, the canonical URL,
 * and the same words on the Open Graph and X cards. The share image comes from the page's
 * `opengraph-image` file.
 */
export function pageMetadata({
  title,
  description,
  path,
  absolute = false,
  noindex = false,
}: {
  title: string
  description: string
  /** The page's own path, e.g. `/delivery`; becomes the canonical URL. */
  path: string
  /** Use the title as written, without the "| ShipEast" suffix (the home page). */
  absolute?: boolean
  noindex?: boolean
}): Metadata {
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: site.name,
      locale: 'en_US',
      url: path,
      title,
      description,
    },
    twitter: { card: 'summary_large_image', title, description },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  }
}

/**
 * Keep a description within the 160 characters a results page shows: cut at the last full
 * sentence that fits, or the last word with an ellipsis.
 */
export function fitDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max)
  const stop = cut.lastIndexOf('. ')
  if (stop > 80) return cut.slice(0, stop + 1)
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…'
}
