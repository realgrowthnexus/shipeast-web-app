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
    // A small line above the page's opening, never a band (docs/PAGE-RULES.md §10).
    <div>
      <div className="mx-auto flex max-w-wide items-center gutter pt-3 md:pt-4">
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
