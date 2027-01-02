import type { NextConfig } from 'next'

/**
 * Security headers on every response. The site may not be framed by another site (stops
 * clickjacking on checkout and admin), the browser must trust our content types, links to other
 * sites carry only our origin, and powerful browser features are off except what the driver app
 * may need on our own pages. No full content-security policy yet: PayPal's checkout script loads
 * from several PayPal hosts, so a strict policy needs its own testing with live keys. HTTPS-only
 * (HSTS) is sent here, as not every host adds it.
 */
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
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
  // Lets parallel local dev servers each keep their own build folder (NEXT_DIST_DIR=.next-a).
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
  cacheComponents: true,
  experimental: {
    // Run PostCSS (Tailwind) in worker threads, not child processes on a loopback port: Hostinger's
    // build servers refuse loopback connections, so the child-process mode fails there.
    turbopackPluginRuntimeStrategy: 'workerThreads',
    // Receipt and door photos are posted to server actions. The browser shrinks them first, but a
    // photo it can't shrink (some HEIC files) still has to fit.
    serverActions: { bodySizeLimit: '9mb' },
  },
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
