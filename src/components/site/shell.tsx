import { Bricolage_Grotesque, Caveat } from 'next/font/google'
import { Suspense, type ReactNode } from 'react'
import { preconnect } from 'react-dom'
import { HomeFooter } from '@/components/home/footer'
import { HomeHeader } from '@/components/home/header'
import { HomeHydrated } from '@/components/home/hydrated'
import { SupportChat } from '@/components/home/support-chat'
import { RouteMotion } from '@/components/motion/route-motion'
import { MotionProvider } from '@/components/motion/motion-provider'
import { JsonLd } from '@/components/sections/json-ld'
import { BackToTop } from '@/components/site/back-to-top'
import { CookieBanner } from '@/components/site/cookie-banner'
import { DemoBanner } from '@/components/site/demo-banner'
import { getActiveZones, getFaqs, getSettings } from '@/lib/data/site'
import { isDemoMode } from '@/lib/env'
import { formatJamaicanPhone } from '@/lib/format'
import { earliestCutoff, joinParishes, pickHomeFaqs } from '@/lib/home'
import { site } from '@/lib/site'

/** Headings: a chunky grotesque that reads like painted shop signage. */
const bricolage = Bricolage_Grotesque({
  variable: '--font-bricolage',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
})

/** One handwritten accent, for the gift note only. */
const caveat = Caveat({
  variable: '--font-caveat',
  subsets: ['latin'],
  weight: ['700'],
  display: 'swap',
})

/**
 * The one site shell (approved with home v3, rolled out November 14, 2026): the ticker strip,
 * white store header with its aisle row, the oxblood footer and the support chat, around every
 * public page. `data-home` turns on the photo fade-in and its no-JavaScript failsafe.
 */
export async function SiteShell({ children }: { children: ReactNode }) {
  preconnect('https://images.unsplash.com')
  const [settings, zones, faqs] = await Promise.all([getSettings(), getActiveZones(), getFaqs()])
  const parishList = joinParishes(zones.map((z) => z.parish))
  const phone = formatJamaicanPhone(settings.phone)
  const whatsappDigits = settings.whatsapp.replace(/\D/g, '')
  const [street, locality] = (site.registeredAddress ?? '').split('\n')
  // One business entity, the same on every page (docs/seo/PLAN.md §4): search engines and AI
  // answer engines join the facts here to the company name, site and WhatsApp.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'Organization'],
    '@id': `${site.url}/#business`,
    name: site.company,
    alternateName: [site.name, 'ShipEast'],
    url: site.url,
    logo: `${site.url}/brand/shipeast-logo.png`,
    image: `${site.url}/brand/og-default.png`,
    email: site.email,
    ...(phone ? { telephone: `+${phone.replace(/\D/g, '')}` } : {}),
    description: site.description,
    slogan: 'We Shop. We Deliver. We Care.',
    ...(site.trn ? { taxID: site.trn } : {}),
    address: {
      '@type': 'PostalAddress',
      ...(street ? { streetAddress: street } : {}),
      addressLocality: locality?.split(',')[0] || 'Morant Bay',
      addressRegion: 'St. Thomas',
      addressCountry: 'JM',
    },
    areaServed: zones.map((z) => ({ '@type': 'AdministrativeArea', name: `${z.parish}, Jamaica` })),
    currenciesAccepted: 'USD',
    paymentAccepted: 'PayPal, Credit Card, Debit Card, Bank Transfer',
    priceRange: '$$',
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:00',
        closes: '17:00',
      },
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        email: site.email,
        ...(phone ? { telephone: `+${phone.replace(/\D/g, '')}` } : {}),
        areaServed: ['US', 'GB', 'CA', 'JM'],
        availableLanguage: 'English',
      },
    ],
    ...(whatsappDigits ? { sameAs: [`https://wa.me/${whatsappDigits}`] } : {}),
    knowsAbout: [
      'Grocery delivery in Jamaica',
      'Sending groceries to family in Jamaica from abroad',
      'Care packages and gift baskets for Jamaica',
    ],
  }

  return (
    <div
      data-home=""
      className={`${bricolage.variable} ${caveat.variable} flex flex-1 flex-col bg-page text-ink`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: site.name,
          url: site.url,
          potentialAction: {
            '@type': 'SearchAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: `${site.url}/search?q={search_term_string}`,
            },
            'query-input': 'required name=search_term_string',
          },
        }}
      />
      <a
        href="#main"
        className="sr-only z-overlay rounded-md bg-surface px-4 py-3 font-semibold text-crimson focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      {/* Scroll reveals and lazy photos start hidden; without JavaScript they never would show. */}
      <noscript>
        <style>{'[data-reveal],[data-fade]{opacity:1!important;transform:none!important}'}</style>
      </noscript>
      <MotionProvider>
        <HomeHydrated />
        <Suspense fallback={null}>
          <RouteMotion />
        </Suspense>
        <BackToTop />
        {isDemoMode() && <DemoBanner />}
        <HomeHeader parishList={parishList} cutoff={earliestCutoff(zones)} />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <HomeFooter settings={settings} parishList={parishList} />
        <CookieBanner />
        <SupportChat
          faqs={pickHomeFaqs(faqs).map((f) => ({
            id: f.id,
            question: f.question,
            answer: f.answer,
          }))}
          whatsapp={settings.whatsapp.replace(/\D/g, '')}
          email={settings.email}
          phone={(settings.phone && formatJamaicanPhone(settings.phone)) || ''}
        />
      </MotionProvider>
    </div>
  )
}
