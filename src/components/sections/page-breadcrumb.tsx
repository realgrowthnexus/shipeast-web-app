import { Breadcrumb } from '@/components/shop/breadcrumb'
import { site } from '@/lib/site'
import { JsonLd } from './json-ld'

type Crumb = { href?: string; label: string }

/**
 * The trail at the top of an inner page (Home › Help › Delivery areas), plus the matching
 * BreadcrumbList so search results show the path instead of a bare URL. The last item is the
 * page itself and has no link.
 */
export function PageBreadcrumb({ items }: { items: Crumb[] }) {
  const trail: Crumb[] = [{ href: '/', label: 'Home' }, ...items]
  return (
    <div className="border-b border-line bg-surface">
      <div className="mx-auto flex min-h-11 max-w-wide items-center gutter py-2">
        <Breadcrumb items={trail} />
      </div>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: trail.map((c, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: c.label,
            ...(c.href ? { item: new URL(c.href, site.url).toString() } : {}),
          })),
        }}
      />
    </div>
  )
}
