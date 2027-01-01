import type { MetadataRoute } from 'next'
import { isDemoMode } from '@/lib/env'
import { site } from '@/lib/site'

/** Private and per-visitor pages: never worth a search result. */
const PRIVATE = [
  '/account',
  '/admin',
  '/driver',
  '/checkout',
  '/basket',
  '/order/',
  '/track/',
  '/api/',
  '/auth/',
  '/signin',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/account-deleted',
  '/maintenance',
  '/styleguide',
]

/**
 * AI answer engines and their search crawlers (docs/seo/PLAN.md §6). Named so the welcome is
 * explicit: ShipEast wants ChatGPT, Claude, Perplexity, Gemini and Copilot to read and cite the
 * public pages, and `/llms.txt` gives them the short version.
 */
const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
  'DuckAssistBot',
  'CCBot',
]

export default function robots(): MetadataRoute.Robots {
  // Keep the placeholder preview out of search results until the real catalogue is live.
  if (isDemoMode()) return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE },
      { userAgent: AI_CRAWLERS, allow: '/', disallow: PRIVATE },
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  }
}
