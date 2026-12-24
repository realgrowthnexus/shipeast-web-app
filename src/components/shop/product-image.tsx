import { Baby, Pill, ShoppingBasket, SprayCan, Wheat, type LucideIcon } from 'lucide-react'
import { FadeImage, StockImage } from '@/components/site/stock-photo'
import { cn } from '@/lib/cn'
import { productPhotos } from '@/lib/photos/products'

/** Each department's icon (the placeholder's mark); anything else gets a basket. */
export const departmentIcons: Record<string, LucideIcon> = {
  'cat-groceries': Wheat,
  'cat-household': SprayCan,
  'cat-pharmacy': Pill,
  'cat-baby': Baby,
}

/** True when a product has a real photo: an upload or a stock photo of that exact item. */
export function hasProductPhoto(product: { imagePath: string | null; slug: string }) {
  return Boolean(product.imagePath || productPhotos[product.slug])
}

/**
 * Product photo. An uploaded photo wins; otherwise a stock photo of that exact item (by slug);
 * otherwise a branded placeholder: a plain icon (`icon`), or the department mark in a white disc
 * with the size (`label`, the shop listing).
 */
export function ProductImage({
  src,
  alt,
  categoryId,
  slug,
  className,
  sizes = '(min-width: 1024px) 25vw, 50vw',
  placeholder = 'icon',
  size,
  eager = false,
  priority = false,
  imgClassName,
}: {
  src: string | null
  alt: string
  categoryId?: string
  /** The product's slug, to find its stock photo when nothing was uploaded. */
  slug?: string
  className?: string
  sizes?: string
  /** What shows when there is no photo. `label` shows the department mark and `size`. */
  placeholder?: 'icon' | 'label'
  /** Kept for callers; the name is the card's link text, so the tile doesn't repeat it. */
  name?: string
  size?: string
  /** Load at once (the first row of a grid). */
  eager?: boolean
  /** High fetch priority (the first two tiles on a phone). */
  priority?: boolean
  /** Replaces the pack shot's image classes (the home shelf blends it into a grey well). */
  imgClassName?: string
}) {
  const Icon = (categoryId && departmentIcons[categoryId]) || ShoppingBasket
  const stock = !src && slug ? productPhotos[slug] : undefined
  if (stock)
    return (
      <StockImage
        photo={stock}
        alt={alt}
        sizes={sizes}
        zoom
        eager={eager}
        priority={priority}
        className={cn('aspect-[4/3] rounded-md', className)}
      />
    )
  if (!src && placeholder === 'label')
    return (
      // Decorative: the name is the card's link text right below, so it isn't repeated here.
      // A quiet department mark in a white disc, on a soft well, so a product without its
      // picture yet still looks deliberate next to the pack shots.
      <div
        aria-hidden
        className={cn(
          'relative grid aspect-square place-items-center overflow-hidden rounded-md bg-surface-muted',
          className,
        )}
      >
        <span className="flex flex-col items-center gap-3">
          <span className="grid size-16 place-items-center rounded-full bg-surface ring-1 ring-line transition-transform duration-500 ease-hover group-hover:scale-105 motion-reduce:transition-none">
            <Icon className="size-7 text-crimson" strokeWidth={1.75} aria-hidden />
          </span>
          {size && (
            <span className="max-w-[12ch] truncate text-xs font-medium text-ink-muted">{size}</span>
          )}
        </span>
      </div>
    )
  // A pack shot on white (ShipEast's own product pictures, or a store's own photo linked from
  // its site, e.g. Gibbo Trading's): show all of it, on white.
  const remote = Boolean(src && /^https?:\/\//.test(src))
  const packShot = Boolean(src?.startsWith('/products/')) || remote
  return (
    <div
      className={cn(
        'relative aspect-[4/3] overflow-hidden rounded-md',
        packShot ? 'bg-surface' : 'bg-page',
        className,
      )}
    >
      {src ? (
        <FadeImage
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          loading={eager ? 'eager' : undefined}
          // A store's photos are already small (300px WebP) and live on its own server.
          unoptimized={remote}
          fetchPriority={priority ? 'high' : undefined}
          className={cn(
            packShot
              ? (imgClassName ??
                  'object-contain p-2 transition-[opacity,scale] duration-500 ease-hover group-hover:scale-[1.04] motion-reduce:transition-none')
              : 'object-cover',
          )}
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center" role="img" aria-label={alt}>
          <Icon className="size-8 text-ink-muted" strokeWidth={1.5} aria-hidden />
        </div>
      )}
    </div>
  )
}
