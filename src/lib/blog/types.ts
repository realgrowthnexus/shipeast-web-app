import type { StockPhotoKey } from '@/lib/stock-photos'

/** One block of an article. Inline text may hold `[label](/path)` links and `**bold**`. */
export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string; id: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'tip'; title: string; text: string }

export interface Post {
  slug: string
  /** The headline on the page and in search results (the layout adds "| ShipEast"). */
  title: string
  /** 140-160 characters, for the results page. */
  description: string
  /** Two or three sentences that answer the question outright: what answer engines quote. */
  answer: string
  category: 'Guides' | 'Delivery areas' | 'Ideas'
  /** `YYYY-MM-DD`. */
  published: string
  updated?: string
  cover: StockPhotoKey
  keywords: string[]
  body: Block[]
  faqs: { q: string; a: string }[]
  /** Pages of the site this article should send readers to next. */
  related: { href: string; label: string }[]
}
