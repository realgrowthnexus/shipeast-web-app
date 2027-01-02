import { Mail } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { HelpTitle } from '@/components/pages/help/help-title'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { Alert } from '@/components/ui/alert'
import { card, chip } from '@/components/ui/kit'
import { PageEnd } from '@/components/ui/page-section'
import { cn } from '@/lib/cn'
import { LEGAL_SLUGS, getLegalPage } from '@/lib/data/legal'
import { formatDate } from '@/lib/format'
import { pageMetadata } from '@/lib/seo'
import { site } from '@/lib/site'

export function generateStaticParams() {
  return LEGAL_SLUGS.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps<'/legal/[slug]'>): Promise<Metadata> {
  const page = await getLegalPage((await params).slug)
  return page
    ? pageMetadata({ title: page.title, path: `/legal/${page.slug}`, description: page.summary })
    : {}
}

const titles: Record<string, string> = {
  terms: 'Terms',
  privacy: 'Privacy',
  refunds: 'Refunds',
  substitutions: 'Substitutions',
  delivery: 'Delivery',
  cookies: 'Cookies',
}

/** A heading as an anchor id: "Who we are" → "who-we-are". */
const anchor = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const sideLink =
  'flex min-h-10 items-center rounded-md px-2.5 text-small text-ink-body transition-colors duration-200 hover:bg-surface-muted hover:text-crimson'

/**
 * A policy (pages v4, docs/pages-v4/PLAN-C-content.md §1.7): a document title row, the text in
 * a white reading card, and beside it on wide screens the contents and the other policies.
 */
export default async function LegalPage({ params }: PageProps<'/legal/[slug]'>) {
  const { slug } = await params
  const page = await getLegalPage(slug)
  if (!page) notFound()

  return (
    <>
      <PageBreadcrumb items={[{ label: page.title }]} />
      <HelpTitle title={page.title} lead={page.summary}>
        <p className="mt-3 text-small text-ink-muted">
          Last updated{' '}
          <time dateTime={page.updated}>{formatDate(`${page.updated}T12:00:00Z`)}</time>
        </p>
      </HelpTitle>

      <nav aria-label="Policies" className="mx-auto w-full max-w-wide gutter pt-6 lg:hidden">
        <ul className="flex flex-wrap gap-2">
          {LEGAL_SLUGS.map((s) => (
            <li key={s}>
              <Link
                href={`/legal/${s}`}
                aria-current={s === slug ? 'page' : undefined}
                className={cn(
                  chip,
                  'min-h-control px-4 text-small hover:border-crimson hover:text-crimson aria-[current=page]:border-crimson aria-[current=page]:bg-crimson aria-[current=page]:text-on-dark',
                )}
              >
                {titles[s]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mx-auto grid w-full max-w-wide items-start gap-6 gutter pt-6 md:pt-8 lg:grid-cols-12">
        <article
          className={cn(
            card,
            'animate-settle rounded-2xl p-5 motion-reduce:animate-none sm:p-8 lg:col-span-8 lg:p-10',
          )}
          style={{ animationDelay: '120ms' }}
        >
          {page.draft && (
            <Alert tone="warn" title="Draft wording" className="mb-8">
              ShipEast will review this policy before the site goes live.
            </Alert>
          )}
          <div className="max-w-[70ch] text-body leading-relaxed text-ink-body">
            {page.sections.map((section, i) => (
              <section
                key={section.heading}
                aria-labelledby={anchor(section.heading)}
                className={i > 0 ? 'mt-8' : undefined}
              >
                <h2
                  id={anchor(section.heading)}
                  className="scroll-mt-header font-display text-h3 font-semibold text-ink"
                >
                  {section.heading}
                </h2>
                {section.body.map((p) => (
                  <p key={p.slice(0, 40)} className="mt-3">
                    {p}
                  </p>
                ))}
              </section>
            ))}
            <p className="mt-10 flex items-start gap-2 border-t border-line pt-6 text-small text-ink-muted">
              <Mail className="mt-0.5 size-icon-sm shrink-0 text-crimson" aria-hidden />
              <span>
                Questions about this policy? Email{' '}
                <a
                  href={`mailto:${site.email}`}
                  className="font-semibold text-crimson underline-offset-4 hover:underline"
                >
                  {site.email}
                </a>
                .
              </span>
            </p>
          </div>
        </article>

        <aside className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-[calc(var(--header-height)+1.5rem)] flex flex-col gap-4">
            {page.sections.length > 2 && (
              <nav aria-labelledby="toc" className={cn(card, 'p-5')}>
                <p id="toc" className="text-small font-semibold text-ink">
                  On this page
                </p>
                <ol className="mt-3 flex flex-col gap-0.5">
                  {page.sections.map((s) => (
                    <li key={s.heading}>
                      <a href={`#${anchor(s.heading)}`} className={sideLink}>
                        {s.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
            <nav aria-labelledby="other-policies" className={cn(card, 'p-5')}>
              <p id="other-policies" className="text-small font-semibold text-ink">
                Policies
              </p>
              <ul className="mt-3 flex flex-col gap-0.5">
                {LEGAL_SLUGS.map((s) => (
                  <li key={s}>
                    <Link
                      href={`/legal/${s}`}
                      aria-current={s === slug ? 'page' : undefined}
                      className={cn(
                        sideLink,
                        'aria-[current=page]:bg-surface-selected aria-[current=page]:font-semibold aria-[current=page]:text-crimson-deep',
                      )}
                    >
                      {titles[s]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>
      </div>
      <PageEnd />
    </>
  )
}
