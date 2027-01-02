import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { HomeDepartments } from '@/components/home/departments'
import { SearchBox } from '@/components/shop/search-box'
import { arrow, btn } from '@/components/ui/kit'
import { HeroFrame, PageEnd } from '@/components/ui/page-section'
import { cn } from '@/lib/cn'
import { getCategories } from '@/lib/data/site'
import { pickHomeDepartments } from '@/lib/home'
import { homeDepartments } from '@/lib/home-picks'

/**
 * The (site) 404 (pages v4, docs/pages-v4/PLAN-C-content.md §1.9): a crimson centred statement
 * with the shop search, then the home page's department tiles, so people get shopping again.
 * The shared `NotFoundContent` stays for the root 404.
 */
export async function HelpNotFound() {
  const departments = pickHomeDepartments(await getCategories(), homeDepartments)
  return (
    <>
      <HeroFrame className="lg:min-h-[22rem]">
        <div className="mx-auto flex max-w-2xl flex-col items-center px-5 py-10 text-center sm:px-10 md:py-14">
          <div className="animate-rise motion-reduce:animate-none">
            <p className="text-small font-semibold text-blush">Page not found</p>
            <h1
              id="page-h1"
              className="mt-2 font-display text-h1 font-semibold text-balance text-on-dark"
            >
              We can’t find that page
            </h1>
            <p className="mx-auto mt-2 max-w-md text-body text-on-crimson-muted">
              The link may be old, or the item may no longer be sold. Search the shop, or pick a
              department below.
            </p>
          </div>
          <div
            className="mt-8 w-full animate-settle motion-reduce:animate-none"
            style={{ animationDelay: '140ms' }}
          >
            <SearchBox id="nf-q" tone="onDark" />
          </div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link href="/" className={cn(btn.outlineOnDark, 'group')}>
              Go to the home page
              <ArrowRight className={arrow} aria-hidden />
            </Link>
            <Link href="/contact" className={btn.outlineOnDark}>
              Contact us
            </Link>
          </div>
        </div>
      </HeroFrame>
      <HomeDepartments categories={departments} />
      <PageEnd />
    </>
  )
}
