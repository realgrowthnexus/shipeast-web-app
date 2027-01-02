import { Clock } from 'lucide-react'
import Link from 'next/link'
import { StockPhoto } from '@/components/site/stock-photo'
import { linkCard } from '@/components/ui/kit'
import { readingMinutes } from '@/lib/blog/posts'
import type { Post } from '@/lib/blog/types'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/format'

type Look = 'featured' | 'side' | 'grid'

/** Date and reading time, in one quiet line. */
function Meta({ post }: { post: Post }) {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-ink-muted">
      <time dateTime={post.published}>{formatDate(`${post.published}T12:00:00`)}</time>
      <span className="inline-flex items-center gap-1">
        <Clock className="size-3.5" aria-hidden />
        {readingMinutes(post)} min read
      </span>
    </p>
  )
}

/**
 * A guide as a link card (pages v4, docs/pages-v4/PLAN-C-content.md §1.1). `featured`: the big
 * photo on top and the short answer under the title. `side`: a smaller card with the photo at the
 * left. `grid`: the three-up card. The whole card lifts, the photo zooms and the title turns
 * crimson under the pointer.
 */
export function PostCard({
  post,
  look = 'grid',
  headingLevel = 'h3',
  preload = false,
}: {
  post: Post
  look?: Look
  headingLevel?: 'h2' | 'h3'
  preload?: boolean
}) {
  const H = headingLevel
  const side = look === 'side'
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={cn(linkCard, 'h-full', side && 'flex-row items-stretch')}
    >
      <StockPhoto
        name={post.cover}
        sizes={
          look === 'featured'
            ? '(min-width: 1024px) 46vw, 100vw'
            : side
              ? '(min-width: 1024px) 14vw, 40vw'
              : '(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw'
        }
        className={cn(
          'photo-loading shrink-0 rounded-none',
          look === 'featured' && 'aspect-16/10',
          look === 'grid' && 'aspect-16/10',
          side && 'w-[38%] self-stretch sm:w-[40%]',
        )}
        zoom
        preload={preload}
        alt=""
      />
      <div
        className={cn(
          'flex flex-1 flex-col',
          look === 'featured' ? 'p-5 sm:p-7' : side ? 'justify-center p-4 sm:p-5' : 'p-5',
        )}
      >
        <p className="text-xs font-semibold text-crimson">{post.category}</p>
        <H
          className={cn(
            'mt-1.5 font-display font-semibold text-balance text-ink transition-colors duration-200 group-hover:text-crimson',
            look === 'featured' ? 'text-h2' : side ? 'text-body' : 'text-h3',
          )}
        >
          {post.title}
        </H>
        <p
          className={cn(
            'mt-2 text-ink-body',
            look === 'featured' ? 'line-clamp-2 text-body' : 'text-small',
            look === 'grid' && 'line-clamp-2',
            side && 'line-clamp-3 max-sm:hidden',
          )}
        >
          {post.answer}
        </p>
        <div className={cn('mt-auto', side ? 'pt-3' : 'pt-4')}>
          <Meta post={post} />
        </div>
      </div>
    </Link>
  )
}
