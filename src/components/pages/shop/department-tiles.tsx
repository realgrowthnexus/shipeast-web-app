import Link from 'next/link'
import { HomePackShot } from '@/components/home/pack-shot'
import { Stagger, StaggerItem } from '@/components/motion/reveal'
import { CategoryIcon } from '@/components/site/category-icon'
import { cn } from '@/lib/cn'
import { departmentShots } from '@/lib/home-picks'

/**
 * Department tiles, exactly the home's (docs/pages-v4/PLAN-A-shop.md §0): a real product from
 * the department whole on a grey well, the name under it and a 3px crimson edge. On hover the
 * tile lifts, the product leans in and the name turns crimson. They rise in one after another.
 */
export function DepartmentTiles({
  departments,
  className,
}: {
  departments: { slug: string; name: string }[]
  className?: string
}) {
  if (departments.length === 0) return null
  return (
    <Stagger
      className={cn(
        'grid grid-cols-3 gap-2.5 sm:gap-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-4 xl:grid-cols-8',
        className,
      )}
    >
      {departments.map((d) => {
        const shot = departmentShots[d.slug]
        return (
          <StaggerItem key={d.slug}>
            <Link
              href={`/shop/${d.slug}`}
              className="group relative flex h-full card-rise flex-col overflow-hidden rounded-xl border border-line bg-surface hover:border-line-hover"
            >
              <span className="relative m-1.5 grid aspect-square place-items-center overflow-hidden rounded-lg bg-surface-muted sm:m-2">
                {shot ? (
                  <HomePackShot
                    shot={shot}
                    sizes="(min-width: 1024px) 180px, (min-width: 768px) 22vw, 30vw"
                    className="absolute inset-[9%]"
                    imgClassName="mix-blend-multiply transition-transform duration-500 ease-hover group-hover:scale-110 motion-reduce:transition-none"
                  />
                ) : (
                  <span className="text-crimson [&_svg]:size-8">
                    <CategoryIcon slug={d.slug} />
                  </span>
                )}
              </span>
              <span className="line-clamp-2 min-h-[2lh] px-2.5 pt-1 pb-3 text-xs leading-snug font-semibold text-ink transition-colors duration-150 group-hover:text-crimson sm:px-3 sm:text-small">
                {d.name}
              </span>
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-crimson" />
            </Link>
          </StaggerItem>
        )
      })}
    </Stagger>
  )
}
