/**
 * Where to go after signing in. Only paths on this site are allowed, so a crafted
 * `?next=https://evil.example` link can't bounce someone off to another site.
 */
export function safeNext(value: unknown, fallback = '/account'): string {
  if (typeof value !== 'string') return fallback
  // No control characters or backslashes at all: browsers drop tabs and newlines and read `\`
  // as `/`, so `/\t/evil.example` or `/\\evil.example` would otherwise leave the site.
  if (!value.startsWith('/') || /[\u0000-\u001f\u007f\\]/.test(value)) return fallback
  if (value.startsWith('//')) return fallback
  // Last check, the way the browser will read it: it must stay on this site.
  const base = 'https://shipeastja.invalid'
  if (new URL(value, base).origin !== base) return fallback
  return value
}

export function withNext(path: string, next: string | undefined): string {
  return next && next !== '/account' ? `${path}?next=${encodeURIComponent(next)}` : path
}

/** One value from a search param that may repeat. */
export const param = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value
