import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { StockPhoto } from '@/components/site/stock-photo'
import { arrow, btn } from '@/components/ui/kit'
import { HeroFrame } from '@/components/ui/page-section'
import { site } from '@/lib/site'

/**
 * The opening (docs/pages-v4/PLAN-B-guides.md §4): a photo band. The grocer with fresh tomatoes
 * fills the frame under a flat oxblood overlay at 65% (white text stays above 5:1 even over a
 * white pixel), and the promise sits bottom-left. No gradient.
 */
export function AboutHero() {
  return (
    <HeroFrame id="about-title" tone="none" className="relative isolate text-on-dark on-dark-focus">
      <StockPhoto
        name="companyGrocer"
        alt=""
        preload
        sizes="(min-width: 1280px) 1216px, 100vw"
        className="absolute inset-0 -z-10 rounded-none"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-oxblood opacity-65" />
      <div className="flex min-h-[26rem] animate-rise flex-col justify-end px-6 py-8 sm:px-10 sm:py-10 lg:min-h-[28rem] lg:px-14 lg:py-12">
        <h1
          id="about-title"
          className="max-w-[18ch] font-display text-h1 font-semibold text-balance"
        >
          A St. Thomas courier, shopping for your family
        </h1>
        <p className="mt-4 max-w-lg text-body text-on-dark">
          {site.company} runs errands for people who can&rsquo;t be there themselves. Now we shop
          for yours, and deliver to the door.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link href="/shop" className={`group ${btn.onDark} ${btn.lg}`}>
            Start shopping
            <ArrowRight className={arrow} aria-hidden />
          </Link>
          <a href="#company-details" className={`${btn.outlineOnDark} ${btn.lg}`}>
            Company details
          </a>
        </div>
      </div>
    </HeroFrame>
  )
}
