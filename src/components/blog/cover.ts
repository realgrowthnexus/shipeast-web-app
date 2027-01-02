import type { Post } from '@/lib/blog/types'
import { stockPhotos } from '@/lib/stock-photos'

/** A guide's cover as a 1200 x 630 share card, cropped by Unsplash's CDN. */
export function coverCard(post: Pick<Post, 'cover'>): string {
  return `${stockPhotos[post.cover].src}?auto=format&fit=crop&w=1200&h=630&q=70`
}
