import { ExternalLink } from 'lucide-react'
import type { Metadata } from 'next'
import { HelpTitle } from '@/components/pages/help/help-title'
import { StockImage } from '@/components/site/stock-photo'
import { card, chip } from '@/components/ui/kit'
import { PageEnd } from '@/components/ui/page-section'
import { cn } from '@/lib/cn'
import { productPhotos } from '@/lib/photos/products'
import { pageMetadata } from '@/lib/seo'
import { photoPageUrl, photographerUrl, stockPhotos, unsplashUrl } from '@/lib/stock-photos'

export const metadata: Metadata = pageMetadata({
  title: 'Photo Credits',
  path: '/photo-credits',
  description:
    'The photographers whose work appears on the ShipEast Shop & Send website, with links to their Unsplash pages.',
})

/**
 * Photo credits (pages v4, docs/pages-v4/PLAN-C-content.md §1.8): every stock photo on the site
 * as a small card with its own thumbnail, so it is clear which picture each credit is for.
 */
export default function PhotoCreditsPage() {
  // The same photo can be registered under two names; credit it once.
  const photos = [
    ...new Map(
      [...Object.values(stockPhotos), ...Object.values(productPhotos)].map((p) => [
        p.unsplashId,
        p,
      ]),
    ).values(),
  ].sort((a, b) => a.photographer.localeCompare(b.photographer))
  return (
    <>
      <HelpTitle
        title="Photo credits"
        lead={
          <>
            Photos of people and places on this site are from{' '}
            <a
              href={unsplashUrl}
              className="font-semibold text-crimson underline-offset-4 hover:underline"
            >
              Unsplash
            </a>
            , used under the Unsplash License. Product photos are ShipEast’s own.
          </>
        }
      />
      <section
        aria-labelledby="credits-h"
        className="mx-auto w-full max-w-wide gutter pt-6 md:pt-8"
      >
        <h2 id="credits-h" className="sr-only">
          Photos and photographers
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {photos.map((p) => (
            <li key={p.unsplashId} className={cn(card, 'flex flex-col overflow-hidden')}>
              <StockImage
                photo={p}
                sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                className="photo-loading aspect-3/2 rounded-none"
                alt=""
              />
              <div className="flex flex-1 flex-col gap-2 p-4">
                <a
                  href={photoPageUrl(p)}
                  className="group inline-flex items-start gap-2 text-small font-semibold text-ink hover:text-crimson"
                >
                  <span className="group-hover:underline">{p.alt}</span>
                  <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-ink-muted" aria-hidden />
                  <span className="sr-only">(photo on Unsplash)</span>
                </a>
                <p className="text-small text-ink-muted">
                  Photo by{' '}
                  <a
                    href={photographerUrl(p)}
                    className="font-semibold text-crimson underline-offset-4 hover:underline"
                  >
                    {p.photographer}
                  </a>
                </p>
                <p className="mt-auto pt-1">
                  <span className={cn(chip, 'font-medium text-ink-body')}>{p.usedOn}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <PageEnd />
    </>
  )
}
