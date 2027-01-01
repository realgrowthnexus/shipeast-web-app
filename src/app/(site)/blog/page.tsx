import { BookOpen } from 'lucide-react'
import type { Metadata } from 'next'
import { PostCard } from '@/components/blog/post-card'
import { Reveal } from '@/components/motion/reveal'
import { ExploreMore } from '@/components/sections/explore-more'
import { JsonLd } from '@/components/sections/json-ld'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { TrustStrip } from '@/components/sections/trust-strip'
import { POSTS } from '@/lib/blog/posts'
import { pageMetadata } from '@/lib/seo'
import { site } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: 'Guides: Sending Groceries to Family in Jamaica',
  path: '/blog',
  description:
    'Plain guides for Jamaicans abroad: how to send groceries home, barrels vs buying locally, care package ideas, and delivery in St. Thomas and Kingston.',
})

/** The guides: one featured article, then the rest in a grid. Newest first. */
export default function BlogPage() {
  const [featured, ...rest] = POSTS
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'ShipEast guides',
          url: `${site.url}/blog`,
          publisher: { '@id': `${site.url}/#business` },
          blogPost: POSTS.map((p) => ({
            '@type': 'BlogPosting',
            headline: p.title,
            url: `${site.url}/blog/${p.slug}`,
            datePublished: p.published,
          })),
        }}
      />
      <PageBreadcrumb items={[{ label: 'Guides' }]} />
      <section aria-labelledby="blog-title" className="bg-oxblood text-on-dark on-dark-focus">
        <div className="mx-auto grid max-w-wide gap-6 gutter py-12 md:py-16 lg:grid-cols-12 lg:items-end">
          <div className="animate-rise lg:col-span-8">
            <p className="inline-flex items-center gap-2 rounded-full bg-crimson-deep px-3 py-1 text-small font-semibold">
              <BookOpen className="size-icon-sm" aria-hidden />
              ShipEast guides
            </p>
            <h1 id="blog-title" className="mt-4 font-display text-h1 font-semibold text-balance">
              Sending groceries to family in Jamaica, explained
            </h1>
          </div>
          <p className="animate-rise text-lead text-on-oxblood-muted [animation-delay:120ms] lg:col-span-4">
            Straight answers for Jamaicans abroad, from the team that shops and delivers in St.
            Thomas and Kingston.
          </p>
        </div>
      </section>

      <section aria-label="Articles" className="mx-auto max-w-wide gutter py-10 md:py-12">
        {featured && (
          <Reveal>
            <PostCard post={featured} featured />
          </Reveal>
        )}
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((post, i) => (
            <Reveal as="li" key={post.slug} delay={i * 0.06}>
              <PostCard post={post} />
            </Reveal>
          ))}
        </ul>
      </section>
      <TrustStrip />
      <ExploreMore current="/blog" />
    </>
  )
}
