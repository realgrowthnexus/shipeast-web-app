import type { Metadata, Viewport } from 'next'
import { Figtree } from 'next/font/google'
import { site } from '@/lib/site'
import './globals.css'

const figtree = Figtree({
  variable: '--font-figtree',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: 'Send Groceries to Family in Jamaica | ShipEast Shop & Send',
    // Short suffix, so the words people search for fit in the results page (docs/seo/PLAN.md).
    template: '%s | ShipEast',
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    'send groceries to Jamaica',
    'grocery delivery Jamaica',
    'buy groceries for family in Jamaica',
    'care package Jamaica',
    'gift baskets Jamaica',
    'St. Thomas grocery delivery',
    'Kingston grocery delivery',
    'PriceSmart Jamaica delivery',
    'pay in US dollars',
  ],
  authors: [{ name: site.company, url: site.url }],
  creator: site.company,
  publisher: site.company,
  category: 'shopping',
  formatDetection: { telephone: false },
  // Search Console and Bing Webmaster verification: set the codes in the host's environment.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION
      ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: 'en_US',
  },
  // The share cards are the `opengraph-image.png` files beside each page (docs/BRAND.md).
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  themeColor: '#ae0e31',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${figtree.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  )
}
