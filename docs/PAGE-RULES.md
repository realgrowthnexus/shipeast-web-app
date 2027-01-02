# Page rules: the home v4 look on every page

The owner approved home v4 on January 2, 2027 and asked for every page to follow it. **Every page
MUST follow these rules.** A rule changes only when the owner changes it. They sit on top of
`CLAUDE.md`, `docs/BRAIN.md` and the tokens in `src/app/globals.css`.

The shared kit is in `src/components/ui/`:

- `kit.ts`: button, card, chip, field and link classes.
- `page-section.tsx`: `PageSection`, `SectionHead`, `Band`, `HeroFrame` and `PageEnd`.

Use the kit instead of hand-writing these patterns. The reference is the home page itself:
`src/components/home/*.tsx` and `docs/home-v4/PLAN.md`.

## 1. The feel

- **A calm shop window.** The page is mostly the grey page colour and white cards. It has one
  crimson moment (the opening) and at most one oxblood band.
- **Products and photos do the talking.** Use few words:
  - a section has a title and one line under it;
  - a card has a name, at most two short lines and one action.
- **Cut before you add.** If a section repeats what another says, remove it. Aim for 4 to 7
  sections on a guide page. At 1440px, a guide page should be no taller than about 5,500px.
- **Alive, not busy.** There is one orchestrated entrance, at the opening. Headers fade in as
  they scroll into view, and grids rise one card after another. Cards lift under the pointer
  and button fills slide in. Nothing moves on its own except the header ticker and live dots.

## 2. Page frame and spacing (4px grid)

| What              | Rule                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------ |
| Column            | `mx-auto max-w-wide gutter` (80rem, 16px → 32px sides), the same edge as the header  |
| Opening block     | `HeroFrame`: 16px under the header (`pt-4`), 24px from md (`md:pt-6`)                |
| Between sections  | 48px on phones, 64px from md: `PageSection` (`pt-12 md:pt-16`)                       |
| Full-width band   | `Band`: `mt-12 md:mt-16`, `py-12 md:py-16`, white with hairlines or oxblood          |
| Before the footer | `PageEnd` (48 / 64px), unless the last block is a `Band`                             |
| Heading → content | 24px (`mb-6` in `SectionHead`)                                                       |
| Grid gaps         | 12px on phones, 16px from sm (`gap-3 sm:gap-4`); 24px between big panels             |
| Card padding      | 20px on phones, 24 to 32px on wide screens (`p-5 sm:p-7`, or `p-card` / `p-card-lg`) |

Never stack two paddings (a section's padding plus a child's margin). One source of space per
gap.

## 3. Openings: each page has its own structure

The frame is always `HeroFrame`: 24px corners, in the column, under the header. What goes inside
changes per page, and no page may repeat the home hero (the crimson split with product tiles) or
its neighbour's pattern. Pick from:

- **Crimson split:** text on one side, real products or photos on the other.
- **Photo band:** a full-width photo under a flat oxblood or ink overlay at 55 to 70%, with text
  on it that passes AA. Never a gradient.
- **Centred statement:** a white or crimson frame, a short centred h1, one line, one or two
  actions.
- **Editorial:** a large photo with a white text card beside it, or a featured item with two
  smaller ones.
- **Utility:** no frame. The page's job (basket, checkout, account, a form) starts at once, under
  a plain title row.

Opening sizes:

- Height: `lg:min-h-[22rem]` to `lg:min-h-[30rem]`. Only the home reaches 30rem.
- h1: `font-display text-h1 font-semibold text-balance`, `max-w-[18ch]`.
- Line under the h1: `text-body` or `text-lead`, in `text-on-crimson-muted` on crimson.
- One chip above the h1 at most, using `heroChip`.
- At most two actions.

## 4. Colour

- **Page:** `bg-page`. **Cards:** `bg-surface` with `border-line`; on hover they use
  `border-line-hover`.
- **Crimson:**
  - the opening;
  - primary buttons and links;
  - a 3px bottom edge on department tiles;
  - price tags;
  - small icons.
- **Oxblood:** at most one full-width band per page (proof, a story), and the footer.
- **Grey wells** (`bg-surface-muted`) hold pack shots and icon discs.
- **Banned on content pages:** `bg-mango`, `bg-leaf`, `leaf-soft`, gradients, gloss and tinted
  pinks as fields.
  - `bg-surface-selected` is only for a chosen option or the current item.
  - The green `text-ok` is only for savings and success states.
- Text on crimson or oxblood is `text-on-dark`. Secondary text there is `text-on-crimson-muted`.
  `text-blush` is for icons, numbers and small labels only.

## 5. Type (Figtree body, Bricolage `font-display` headings, the named scale only)

| Role                       | Class                                                          |
| -------------------------- | -------------------------------------------------------------- |
| Page h1 (one per page)     | `font-display text-h1 font-semibold`                           |
| Section title              | `font-display text-title font-semibold` (via `SectionHead`)    |
| Line under a title         | `text-small text-ink-muted` (`mt-1`)                           |
| Card title                 | `text-body font-semibold` or `text-h3 font-semibold`           |
| Body, card text, tables    | `text-small` (14px) or `text-body` (16px), `text-ink-body`     |
| Prices                     | `text-price font-semibold`; J$ helper `text-xs text-ink-muted` |
| Chips and counters         | `text-xs font-semibold`                                        |
| Long reading (blog, legal) | `text-body`, lines under 70 characters, `leading-relaxed`      |

- No `text-display`, `text-numeral` or `text-poster` outside the wordmark.
- No bold above 600 outside the wordmark.
- No hand-set tracking and no uppercase labels.
- Eyebrows only when they add information.

## 6. Shape

| Thing                                    | Corner               |
| ---------------------------------------- | -------------------- |
| Openings, bands' inner panels, big cards | `rounded-2xl` (24px) |
| Cards and tiles                          | `rounded-xl` (20px)  |
| Wells and thumbnails inside a card       | `rounded-lg` (16px)  |
| Buttons and fields                       | `rounded-md` (12px)  |
| Chips, price tags and icon discs         | `rounded-full`       |

Cards are flat at rest (hairline, no shadow). Only floating layers, hovered cards and white
tiles on crimson get a shadow (`shadow-lift`). Dialogs and menus use `shadow-float`.

## 7. Components (from `kit.ts`)

- **Buttons:** 44px (`min-h-control`), or 48px for the opening's main action (`btn.lg`). 14px
  semibold, 12px corners, the fill slides in on hover, and a 1px press.
  - `primary` is the one main action.
  - `outline` is the second action.
  - `soft` is for repeated actions in grids.
  - `onDark` and `outlineOnDark` are for crimson or oxblood.
  - Arrow icons use `arrow`, which nudges right on hover.
- **Link cards:** `linkCard` plus a photo or pack-shot well. On hover, the card lifts 4px, the
  image zooms (`photoZoom`, or `packShot` at 110%) and the name turns crimson.
- **Section header:** the title and one line on the left, with `actionLink` ("See all" plus an
  arrow) on the right. Phones show the short label.
- **Fields:** `field`, 48px tall. The label sits above the field, never inside it. On focus the
  border turns crimson with a 4px soft ring. Errors appear under the field.
- **Icon discs:** `iconDisc`, 40px grey circles with crimson icons.
- **Rails:** use `HomeRail` for sideways scrolling lists. It has arrows on desktop, a swipe on
  phones and the cards bleed to the screen edge.
- **Product cards:** always `ShelfCard` with the soft add button. Never a second product card
  design.

## 8. Motion (`src/components/motion/reveal.tsx`)

- **Opening:** text `animate-rise`; tiles or photos `animate-settle` with 60ms steps. This is the
  page's one orchestrated moment.
- **Section headers:** `Reveal y={0}` (a fade, 0.5s), already inside `SectionHead`.
- **Grids:** `Stagger` and `StaggerItem`, or `Reveal` with `delay={i * 0.08}`, up to 6 items.
- **Hover:** 200ms for colour, 400ms for lifts and 500 to 700ms for image zooms, all with
  `ease-hover`.
- **Reduced motion:** every transform has a `motion-reduce:` fallback. Content is visible
  without JavaScript (the `[data-reveal]` noscript rule in the shell).
- Do not use CSS `scroll-reveal` on new work. Do not use bobbing, parallax on text or looping
  animations.

## 9. Photos and products

- Product pictures come from the live catalogue (Supabase `products` bucket and
  `public/products/`) or the curated copies in `public/home/products/` (`src/lib/home-picks.ts`).
  They sit on grey wells with `mix-blend-multiply`, at `inset-[7%]` to `inset-[9%]`.
- Stock photos only through `StockPhoto` and the registry (`src/lib/photos/`). Use at most two
  per page, and only sharp photos of food, homes, bags and doors. Never offices, laptops or
  phone calls.
- Every image well has a fixed aspect ratio and the `photo-loading` pulse until it loads.

## 10. Shared sections: each in one place only

Repeating the same trust blocks on every page made the site feel crowded. Each shared section
lives on the page where it does its job:

- `AtAGlance`: `/about` only.
- `TrustStrip`: nowhere, because the promise bar covers it. Keep the file for now.
- `StoresWeShop`: retired; `/shop` opens with its own store picker.
- `OrderJourney`: `/how-it-works` and `/track/[token]`.
- `ExploreMore`: optional on guide pages, as the last section, with at most 4 links.
- `PageBreadcrumb`: guide, blog and legal pages only. It is a small line above the opening,
  never a band.
- Closing ask: no page repeats the crimson closing block. End with the page's own next step, or
  with `ExploreMore`.

## 11. Honesty, formats and accessibility (unchanged)

- Follow `CLAUDE.md`:
  - brand roles only;
  - `src/lib/format.ts` for money, dates and phone numbers;
  - "we aim to deliver the same day" and the 3:00 PM cut-off;
  - no invented numbers, reviews or logos;
  - lucide icons only.
- Accessibility: WCAG AA, visible focus, 44px targets, one h1 and headings in order, alt text
  on photos that carry meaning (`alt=""` on decorative pack shots), and it must work at 375px.

## 12. Checklist for every page

- [ ] The opening uses `HeroFrame` (or a utility title row), and its pattern differs from its
      neighbours'.
- [ ] Sections use `PageSection` or `Band`, and the spacing is 48 / 64px everywhere.
- [ ] There is one crimson moment and at most one oxblood band.
- [ ] Buttons, cards, chips and fields come from `kit.ts`.
- [ ] No shared section is repeated against §10.
- [ ] Screenshots are reviewed at 375, 768, 1024 and 1440 with real photos loading: no gaps,
      no orphan words, no overflow.
- [ ] `npm run check` is green.
