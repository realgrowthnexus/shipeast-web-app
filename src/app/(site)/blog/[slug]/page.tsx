import { ArrowRight, Clock, Lightbulb, ShoppingBasket } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PostCard } from '@/components/blog/post-card'
import { RichText } from '@/components/blog/rich-text'
import { Reveal } from '@/components/motion/reveal'
import { JsonLd } from '@/components/sections/json-ld'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { TrustStrip } from '@/components/sections/trust-strip'
import { StockPhoto } from '@/components/site/stock-photo'
import { FaqAccordion } from '@/components/ui/faq-accordion'
import { getPost, POSTS, readingMinutes } from '@/lib/blog/posts'
import type { Block } from '@/lib/blog/types'
import { formatDate } from '@/lib/format'
import { pageMetadata } from '@/lib/seo'
import { site } from '@/lib/site'
import { stockPhotos } from '@/lib/stock-photos'

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }))
}

/** The cover as a 1200 x 630 share card, cropped by Unsplash's CDN. */
const coverCard = (key: (typeof POSTS)[number]['cover']) =>
  `${stockPhotos[key].src}?auto=format&fit=crop&w=1200&h=630&q=70`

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
        { url: coverCard(post.cover), width: 1200, height: 630, alt: stockPhotos[post.cover].alt },
      ],
    },
    twitter: { ...meta.twitter, images: [coverCard(post.cover)] },
  }
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'h2':
      return (
        <h2
          id={block.id}
          className="mt-10 scroll-mt-header font-display text-h2 font-semibold text-ink"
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
        <aside className="mt-6 flex gap-4 rounded-xl border border-line bg-surface-selected p-5">
          <Lightbulb className="mt-0.5 size-icon shrink-0 text-crimson" aria-hidden />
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
 * One guide (docs/seo/PLAN.md §7): the short answer first, a contents list beside the article on
 * wide screens, the questions it answers as an accordion with FAQPage data, then where to go next.
 */
export default async function BlogPostPage({ params }: PageProps<'/blog/[slug]'>) {
  const post = getPost((await params).slug)
  if (!post) notFound()
  const minutes = readingMinutes(post)
  const contents = post.body.filter((b): b is Extract<Block, { type: 'h2' }> => b.type === 'h2')
  const more = POSTS.filter((p) => p.slug !== post.slug).slice(0, 3)
  const url = `${site.url}/blog/${post.slug}`

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.description,
          abstract: post.answer,
          image: coverCard(post.cover),
          datePublished: post.published,
          dateModified: post.updated ?? post.published,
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

      <article>
        <header className="mx-auto max-w-wide gutter pt-10 md:pt-14">
          <div className="max-w-3xl animate-rise">
            <p className="text-small font-semibold text-crimson">{post.category}</p>
            <h1 className="mt-2 font-display text-h1 font-semibold text-balance text-ink">
              {post.title}
            </h1>
            <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-small text-ink-muted">
              <span>By the ShipEast team</span>
              <time dateTime={post.updated ?? post.published}>
                {post.updated ? 'Updated ' : ''}
                {formatDate(`${post.updated ?? post.published}T12:00:00`)}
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
            className="mt-8 aspect-16/9 rounded-2xl md:aspect-21/9"
            preload
          />
        </header>

        <div className="mx-auto grid max-w-wide gap-10 gutter py-10 md:py-12 lg:grid-cols-12">
          <div className="text-body text-ink-body lg:col-span-8">
            <section
              aria-label="The short answer"
              className="rounded-2xl border-l-4 border-crimson bg-surface p-6"
            >
              <p className="text-small font-semibold text-crimson">The short answer</p>
              <p className="mt-2 text-lead text-ink">{post.answer}</p>
            </section>
            <div className="max-w-2xl">
              {post.body.map((block, i) => (
                <BlockView key={i} block={block} />
              ))}
            </div>

            {post.faqs.length > 0 && (
              <section aria-labelledby="post-faqs" className="mt-12">
                <h2 id="post-faqs" className="font-display text-h2 font-semibold text-ink">
                  Questions people ask
                </h2>
                <div className="mt-5">
                  <FaqAccordion
                    defaultOpen={null}
                    items={post.faqs.map((f, i) => ({
                      id: `q${i}`,
                      title: f.q,
                      body: <p>{f.a}</p>,
                    }))}
                  />
                </div>
              </section>
            )}

            <nav aria-label="Read next on ShipEast" className="mt-10 flex flex-wrap gap-2">
              {post.related.map((r) => (
                <Link
                  key={r.href}
                  href={r.href}
                  className="inline-flex min-h-control items-center gap-2 rounded-full border border-line bg-surface px-4 text-small font-semibold text-crimson-deep transition-colors duration-200 hover:border-crimson hover:bg-surface-selected"
                >
                  {r.label}
                  <ArrowRight className="size-icon-sm" aria-hidden />
                </Link>
              ))}
            </nav>
          </div>

          <aside className="lg:col-span-4">
            <div className="flex flex-col gap-5 lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]">
              {contents.length > 1 && (
                <nav
                  aria-labelledby="toc"
                  className="rounded-2xl border border-line bg-surface p-5"
                >
                  <p id="toc" className="text-small font-semibold text-ink">
                    In this guide
                  </p>
                  <ol className="mt-3 flex flex-col gap-1 text-small">
                    {contents.map((h) => (
                      <li key={h.id}>
                        <a
                          href={`#${h.id}`}
                          className="flex min-h-9 items-center rounded-md px-2 text-ink-body transition-colors duration-150 hover:bg-surface-muted hover:text-crimson"
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}
              <div className="rounded-2xl bg-crimson p-6 text-on-dark on-dark-focus">
                <ShoppingBasket className="size-icon-lg" aria-hidden />
                <p className="mt-3 font-display text-h3 font-semibold">Ready to send groceries?</p>
                <p className="mt-1 text-small text-on-crimson-muted">
                  Pay in US dollars. We shop in Jamaica and deliver with photo proof.
                </p>
                <Link
                  href="/shop"
                  className="btn-slide mt-4 inline-flex min-h-control items-center gap-2 rounded-md bg-surface px-5 text-small font-semibold text-crimson-deep [--slide:var(--color-surface-muted)]"
                >
                  Start shopping
                  <ArrowRight className="size-icon-sm" aria-hidden />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </article>

      <section aria-labelledby="more-guides" className="mx-auto max-w-wide gutter pb-12">
        <Reveal y={0}>
          <h2 id="more-guides" className="font-display text-title font-semibold">
            More guides
          </h2>
        </Reveal>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {more.map((p, i) => (
            <Reveal as="li" key={p.slug} delay={i * 0.06}>
              <PostCard post={p} />
            </Reveal>
          ))}
        </ul>
      </section>
      <TrustStrip />
    </>
  )
}
