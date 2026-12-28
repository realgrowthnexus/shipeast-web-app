import type { NextConfig } from 'next'

/**
 * Security headers on every response. The site may not be framed by another site (stops
 * clickjacking on checkout and admin), the browser must trust our content types, links to other
 * sites carry only our origin, and powerful browser features are off except what the driver app
 * may need on our own pages. No full content-security policy yet: PayPal's checkout script loads
 * from several PayPal hosts, so a strict policy needs its own testing with live keys. HTTPS-only
 * (HSTS) is already sent by Vercel for this domain.
 */
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  {
    key: 'Content-Security-Policy',
    value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(self), geolocation=(self), microphone=(), usb=()',
  },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
