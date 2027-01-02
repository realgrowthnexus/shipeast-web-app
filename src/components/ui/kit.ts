/**
 * The home v4 look, as class strings every page shares (docs/PAGE-RULES.md).
 * Buttons: 44px tall (48px for the one hero action), 12px corners, semibold 14px, and a fill
 * that slides in on hover (`btn-slide`). Never restyle a button by hand: pick one of these.
 */
const base =
  'btn-slide inline-flex min-h-control cursor-pointer items-center justify-center gap-2 rounded-md px-5 text-small font-semibold whitespace-nowrap active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60'

export const btn = {
  /** The one main action on a light surface. */
  primary: `${base} bg-crimson text-on-dark [--slide:var(--color-crimson-deep)]`,
  /** A second action on a light surface: white with a line, fills crimson on hover. */
  outline: `${base} border border-crimson bg-surface text-crimson [--slide:var(--color-crimson)] hover:text-on-dark focus-visible:text-on-dark`,
  /** Quiet actions repeated in a grid (add to basket): grey, fills crimson on hover. */
  soft: `${base} bg-surface-muted text-ink [--slide:var(--color-crimson)] hover:text-on-dark focus-visible:text-on-dark`,
  /** The main action on crimson or oxblood. */
  onDark: `${base} bg-surface text-crimson-deep shadow-lift [--slide:var(--color-blush)]`,
  /** A second action on crimson or oxblood. */
  outlineOnDark: `${base} border border-blush text-on-dark [--slide:var(--color-crimson-deep)]`,
  /** The hero's larger size: add after a variant. */
  lg: 'min-h-12 px-6',
} as const

/** "See all" and other text links beside a section title. */
export const actionLink =
  'group inline-flex min-h-control shrink-0 items-center gap-1 text-small font-semibold text-crimson underline-offset-4 hover:underline'

/** The arrow inside buttons and action links: it nudges right on hover. */
export const arrow =
  'size-icon transition-transform duration-200 ease-hover group-hover:translate-x-0.5 motion-reduce:transition-none'

/** A card that is a link: white, hairline, lifts 4px and gains a soft shadow on hover. */
export const linkCard =
  'group card-rise flex flex-col overflow-hidden rounded-xl border border-line bg-surface hover:border-line-hover'

/** A still card (not a link). */
export const card = 'rounded-xl border border-line bg-surface'

/** The grey square a pack shot sits in; pair the image with `packShot`. */
export const packWell =
  'relative grid aspect-square place-items-center overflow-hidden rounded-lg bg-surface-muted'
export const packShot =
  'mix-blend-multiply transition-transform duration-500 ease-hover group-hover:scale-110 motion-reduce:transition-none'

/** A photo inside a link card: zooms a little on hover. */
export const photoZoom =
  'transition-transform duration-700 ease-hover group-hover:scale-105 motion-reduce:transition-none'

/** A small rounded icon disc (promise bar, fact rows). */
export const iconDisc =
  'grid size-10 shrink-0 place-items-center rounded-full bg-surface-muted text-crimson [&_svg]:size-icon'

/** A pill on light surfaces. */
export const chip =
  'inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-ink'

/** The chip at the top of a crimson hero. */
export const heroChip =
  'inline-flex items-center gap-2 self-start rounded-full bg-crimson-deep py-1.5 pr-3.5 pl-2.5 text-xs font-semibold text-on-dark sm:text-small'

/** Text inputs and selects: 48px, 12px corners, a crimson edge and soft ring on focus. */
export const field =
  'h-12 w-full rounded-md border border-line-strong bg-surface px-4 text-body text-ink transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted focus:border-crimson focus:ring-4 focus:ring-surface-selected focus:outline-none lg:text-small'
