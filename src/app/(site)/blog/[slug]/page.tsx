import { ArrowRight, Clock, Lightbulb, ShoppingBasket } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PostCard } from '@/components/blog/post-card'
import { RichText } from '@/components/blog/rich-text'
import { Reveal } from '@/components/motion/reveal'
import { JsonLd } from '@/components/sections/json-ld'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { StockPhoto } from '@/components/site/stock-photo'
import { FaqAccordion } from '@/components/ui/faq-accordion'
import { arrow, btn, chip, iconDisc } from '@/components/ui/kit'
import { PageEnd, PageSection } from '@/components/ui/page-section'
import { coverCard } from '@/components/blog/cover'
import { cn } from '@/lib/cn'
import { getPost, POSTS, readingMinutes } from '@/lib/blog/posts'
import type { Block } from '@/lib/blog/types'
import { formatDate } from '@/lib/format'
import { pageMetadata } from '@/lib/seo'
import { site } from '@/lib/site'
import { stockPhotos } from '@/lib/stock-photos'

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps<'/blog/[slug]'>): Promise<Metadata> {
  const post = getPost((await params).slug)
  if (!post) return {}
  const meta = pageMetadata({
    title: post.title,
    path: `/blog/${post.slug}`,
    description: post.description,
  })
  return {
    ...meta,
    keywords: post.keywords,
    openGraph: {
      ...meta.openGraph,
      type: 'article',
      publishedTime: post.published,
      modifiedTime: post.updated ?? post.published,
      authors: [site.company],
      section: post.category,
      tags: post.keywords,
      images: [
        { url: coverCard(post), width: 1200, height: 630, alt: stockPhotos[post.cover].alt },
      ],
    },
    twitter: { ...meta.twitter, images: [coverCard(post)] },
  }
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'h2':
      return (
        <h2
          id={block.id}
          className="mt-10 scroll-mt-header font-display text-h2 font-semibold text-balance text-ink"
        >
          {block.text}
        </h2>
      )
    case 'h3':
      return <h3 className="mt-6 font-display text-h3 font-semibold text-ink">{block.text}</h3>
    case 'p':
      return (
        <p className="mt-4">
          <RichText text={block.text} />
        </p>
      )
    case 'ul':
    case 'ol': {
      const List = block.type
      return (
        <List
          className={
            block.type === 'ul'
              ? 'mt-4 flex list-disc flex-col gap-2 pl-6 marker:text-crimson'
              : 'mt-4 flex list-decimal flex-col gap-3 pl-6 marker:font-semibold marker:text-crimson'
          }
        >
          {block.items.map((item) => (
            <li key={item} className="pl-1">
              <RichText text={item} />
            </li>
          ))}
        </List>
      )
    }
    case 'tip':
      return (
        <aside className="mt-6 flex gap-4 rounded-xl bg-surface-muted p-5">
          <span className={cn(iconDisc, 'bg-surface')}>
            <Lightbulb aria-hidden />
          </span>
          <div>
            <p className="font-semibold text-ink">{block.title}</p>
            <p className="mt-1 text-small">
              <RichText text={block.text} />
            </p>
          </div>
        </aside>
      )
  }
}

/**
 * One guide (pages v4, docs/pages-v4/PLAN-C-content.md §1.2): a centred header and one framed
 * photo, then the short answer and the article in a reading column, with the contents and a
 * "Start shopping" card beside it on wide screens, the questions it answers (FAQPage data) and
 * the other guides.
 */
export default async function BlogPostPage({ params }: PageProps<'/blog/[slug]'>) {
  const post = getPost((await params).slug)
  if (!post) notFound()
  const minutes = readingMinutes(post)
  const contents = post.body.filter((b): b is Extract<Block, { type: 'h2' }> => b.type === 'h2')
  const more = POSTS.filter((p) => p.slug !== post.slug).slice(0, 3)
  const url = `${site.url}/blog/${post.slug}`
  const date = post.updated ?? post.published

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.description,
          abstract: post.answer,
          image: coverCard(post),
          datePublished: post.published,
          dateModified: date,
          author: { '@type': 'Organization', name: site.company, url: site.url },
          publisher: { '@id': `${site.url}/#business` },
          mainEntityOfPage: url,
          articleSection: post.category,
          keywords: post.keywords.join(', '),
          inLanguage: 'en',
        }}
      />
      {post.faqs.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: post.faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          }}
        />
      )}
      <PageBreadcrumb items={[{ href: '/blog', label: 'Guides' }, { label: post.title }]} />

      <article aria-labelledby="page-h1">
        <header className="mx-auto w-full max-w-wide gutter pt-6 md:pt-10">
          <div className="mx-auto flex max-w-3xl animate-rise flex-col items-center text-center motion-reduce:animate-none">
            <p className={chip}>{post.category}</p>
            <h1
              id="page-h1"
              className="mt-4 max-w-[22ch] font-display text-h1 font-semibold text-balance text-ink"
            >
              {post.title}
            </h1>
            <p className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-small text-ink-muted">
              <span>By the ShipEast team</span>
              <time dateTime={date}>
                {post.updated ? 'Updated ' : ''}
                {formatDate(`${date}T12:00:00`)}
              </time>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-icon-sm" aria-hidden />
                {minutes} min read
              </span>
            </p>
          </div>
          <StockPhoto
            name={post.cover}
            sizes="(min-width: 1280px) 80rem, 100vw"
            className="photo-loading mt-8 aspect-16/10 animate-settle rounded-2xl motion-reduce:animate-none md:aspect-21/9"
            preload
          />
        </header>

        <div className="mx-auto grid w-full max-w-wide gap-8 gutter pt-8 md:pt-12 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 text-body leading-relaxed text-ink-body lg:col-span-8">
            <section
              aria-label="The short answer"
              className="rounded-xl border border-line bg-surface p-5 sm:p-7"
            >
              <p className="text-small font-semibold text-crimson">The short answer</p>
              <p className="mt-2 text-lead leading-relaxed text-ink">{post.answer}</p>
            </section>
            <div className="max-w-[70ch]">
              {post.body.map((block, i) => (
                <BlockView key={i} block={block} />
              ))}
            </div>

            {post.faqs.length > 0 && (
              <section aria-labelledby="post-faqs" className="mt-12 max-w-[70ch]">
                <h2 id="post-faqs" className="mb-6 font-display text-title font-semibold text-ink">
                  Questions people ask
                </h2>
                <FaqAccordion
                  defaultOpen={null}
                  items={post.faqs.map((f, i) => ({
                    id: `q${i}`,
                    title: f.q,
                    body: <p>{f.a}</p>,
                  }))}
                />
              </section>
            )}

            {post.related.length > 0 && (
              <nav aria-label="Read next on ShipEast" className="mt-10 flex flex-wrap gap-2">
                {post.related.map((r) => (
                  <Link
                    key={r.href}
                    href={r.href}
                    className={cn(
                      chip,
                      'group min-h-control px-4 text-small transition-colors duration-200 hover:border-crimson hover:text-crimson',
                    )}
                  >
                    {r.label}
                    <ArrowRight className={cn(arrow, 'size-icon-sm')} aria-hidden />
                  </Link>
                ))}
              </nav>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="flex flex-col gap-4 lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]">
              {contents.length > 1 && (
                <nav
                  aria-labelledby="toc"
                  className="hidden rounded-xl border border-line bg-surface p-5 lg:block"
                >
                  <p id="toc" className="text-small font-semibold text-ink">
                    In this guide
                  </p>
                  <ol className="mt-3 flex flex-col gap-0.5 text-small">
                    {contents.map((h) => (
                      <li key={h.id}>
                        <a
                          href={`#${h.id}`}
                          className="flex min-h-10 items-center rounded-md px-2.5 text-ink-body transition-colors duration-200 hover:bg-surface-muted hover:text-crimson"
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}
              <div className="rounded-xl bg-crimson p-5 text-on-dark on-dark-focus sm:p-7">
                <span className="grid size-10 place-items-center rounded-full bg-crimson-deep text-blush">
                  <ShoppingBasket className="size-icon" aria-hidden />
                </span>
                <p className="mt-4 font-display text-h3 font-semibold">Ready to send groceries?</p>
                <p className="mt-1 text-small text-on-crimson-muted">
                  Pay in US dollars. We shop in Jamaica and deliver with photo proof.
                </p>
                <Link href="/shop" className={cn(btn.onDark, 'group mt-5')}>
                  Start shopping
                  <ArrowRight className={arrow} aria-hidden />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </article>

      {more.length > 0 && (
        <PageSection id="more-guides" title="More guides" sub="Keep reading before you shop.">
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {more.map((p, i) => (
              <Reveal as="li" key={p.slug} delay={i * 0.08}>
                <PostCard post={p} />
              </Reveal>
            ))}
          </ul>
        </PageSection>
      )}
      <PageEnd />
    </>
  )
}
