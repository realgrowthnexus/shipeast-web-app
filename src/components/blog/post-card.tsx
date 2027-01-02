import { ArrowUpRight, Clock } from 'lucide-react'
import Link from 'next/link'
import { StockPhoto } from '@/components/site/stock-photo'
import { readingMinutes } from '@/lib/blog/posts'
import type { Post } from '@/lib/blog/types'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/format'

/** A guide in a list: cover photo, category, headline, the short answer and reading time. */
export function PostCard({ post, featured = false }: { post: Post; featured?: boolean }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={cn(
        'group grid h-full soft-lift overflow-hidden rounded-2xl border border-line bg-surface',
        featured && 'lg:grid-cols-2',
      )}
    >
      <StockPhoto
        name={post.cover}
        sizes={featured ? '(min-width: 1024px) 40vw, 100vw' : '(min-width: 1024px) 30vw, 100vw'}
        className={featured ? 'aspect-16/10 lg:aspect-auto lg:h-full' : 'aspect-16/10'}
        zoom
        alt=""
      />
      <div className={cn('flex flex-col p-5', featured && 'lg:p-10')}>
        <p className="text-small font-semibold text-crimson">{post.category}</p>
        <h3
          className={cn(
            'mt-2 font-display font-semibold text-balance text-ink group-hover:text-crimson',
            featured ? 'text-h2' : 'text-h3',
          )}
        >
          {post.title}
        </h3>
        <p className={cn('mt-2 text-ink-body', featured ? 'text-body' : 'line-clamp-3 text-small')}>
          {post.answer}
        </p>
        <p className="mt-auto flex items-center gap-4 pt-5 text-small text-ink-muted">
          <time dateTime={post.published}>{formatDate(`${post.published}T12:00:00`)}</time>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-icon-sm" aria-hidden />
            {readingMinutes(post)} min read
          </span>
          <ArrowUpRight
            className="ml-auto size-icon text-crimson transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden
          />
        </p>
      </div>
    </Link>
  )
}
