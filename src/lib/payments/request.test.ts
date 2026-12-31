import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
const { sameOrigin } = await import('./request')

const call = (headers: Record<string, string>, url = 'https://0.0.0.0:3000/api/paypal/orders') =>
  new Request(url, { method: 'POST', headers })

describe('sameOrigin (payment routes)', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('accepts our own page behind a proxy whose internal address is 0.0.0.0:3000', () => {
    const site = 'https://forward-slateblue-cat-49.hostingersite.com'
    expect(
      sameOrigin(call({ origin: site, host: 'forward-slateblue-cat-49.hostingersite.com' })),
    ).toBe(true)
    expect(
      sameOrigin(
        call({ origin: site, host: '0.0.0.0:3000', 'x-forwarded-host': new URL(site).host }),
      ),
    ).toBe(true)
  })

  it('accepts the pinned public address', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://shipeastja.com')
    expect(sameOrigin(call({ origin: 'https://shipeastja.com', host: '0.0.0.0:3000' }))).toBe(true)
  })

  it('refuses another site, a look-alike host and a broken origin', () => {
    const host = 'shipeastja.com'
    expect(sameOrigin(call({ origin: 'https://evil.example', host }))).toBe(false)
    expect(sameOrigin(call({ origin: 'https://shipeastja.com.evil.example', host }))).toBe(false)
    expect(sameOrigin(call({ origin: 'null', host }))).toBe(false)
  })

  it('lets same-origin calls without an Origin header through, as browsers send them', () => {
    expect(sameOrigin(call({ host: 'shipeastja.com' }))).toBe(true)
  })
})
