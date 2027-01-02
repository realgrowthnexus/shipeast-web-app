import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { PostCard } from '@/components/blog/post-card'
import { Reveal } from '@/components/motion/reveal'
import { HelpTitle } from '@/components/pages/help/help-title'
import { JsonLd } from '@/components/sections/json-ld'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { arrow, btn } from '@/components/ui/kit'
import { PageEnd, PageSection } from '@/components/ui/page-section'
import { POSTS } from '@/lib/blog/posts'
import { cn } from '@/lib/cn'
import { pageMetadata } from '@/lib/seo'
import { site } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: 'Guides: Sending Groceries to Family in Jamaica',
  path: '/blog',
  description:
    'Plain guides for Jamaicans abroad: how to send groceries home, barrels vs buying locally, care package ideas, and delivery in St. Thomas and Kingston.',
})

/**
 * The guides (pages v4, docs/pages-v4/PLAN-C-content.md §1.1): an editorial front, the newest
 * guide large beside two smaller, then the rest three across, then the way into the shop.
 */
export default function BlogPage() {
  const [featured, ...others] = POSTS
  const beside = others.slice(0, 2)
  const rest = others.slice(2)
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

      <section aria-labelledby="page-h1" className="mx-auto w-full max-w-wide gutter pt-4 md:pt-6">
        <HelpTitle
          title="Guides for sending groceries home"
          lead="Straight answers for Jamaicans abroad, from the team that shops and delivers in St. Thomas and Kingston."
          bare
        />
        {featured && (
          <ul className="mt-6 grid gap-3 sm:gap-4 lg:grid-cols-12">
            <li
              className="animate-settle motion-reduce:animate-none lg:col-span-7"
              style={{ animationDelay: '120ms' }}
            >
              <PostCard post={featured} look="featured" headingLevel="h2" preload />
            </li>
            <li className="grid gap-3 sm:gap-4 lg:col-span-5 lg:grid-rows-2">
              {beside.map((post, i) => (
                <div
                  key={post.slug}
                  className="animate-settle motion-reduce:animate-none"
                  style={{ animationDelay: `${180 + i * 60}ms` }}
                >
                  <PostCard post={post} look="side" headingLevel="h2" />
                </div>
              ))}
            </li>
          </ul>
        )}
      </section>

      {rest.length > 0 && (
        <PageSection
          id="more-guides"
          title="More guides"
          sub="Plain answers, written by the team that does the shopping."
        >
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {rest.map((post, i) => (
              <Reveal as="li" key={post.slug} delay={i * 0.08}>
                <PostCard post={post} />
              </Reveal>
            ))}
          </ul>
        </PageSection>
      )}

      <PageSection id="blog-next" as="div">
        <Reveal className="flex flex-col gap-5 rounded-2xl border border-line bg-surface p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between lg:p-8">
          <div className="max-w-xl">
            <h2 className="font-display text-title font-semibold text-balance text-ink">
              Ready to fill a basket?
            </h2>
            <p className="mt-1 text-small text-ink-muted">
              Pay in US dollars. We shop in Jamaica and send you the receipt and a photo at the
              door.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/shop" className={cn(btn.primary, 'group')}>
              Start shopping
              <ArrowRight className={arrow} aria-hidden />
            </Link>
            <Link href="/baskets" className={btn.outline}>
              Ready-made baskets
            </Link>
          </div>
        </Reveal>
      </PageSection>
      <PageEnd />
    </>
  )
}
