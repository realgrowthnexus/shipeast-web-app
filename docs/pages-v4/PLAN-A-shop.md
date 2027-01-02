# Pages v4, group A: the shop

Routes: `/shop`, `/shop/pricesmart`, `/shop/gibbo`, `/shop/<department>`, `/product/<slug>`,
`/search`, `/baskets`, `/baskets/<slug>`. Rules: `docs/PAGE-RULES.md`. Reference: home v4.

Skills loaded: `frontend-design` (two passes below), `ui-ux-pro-max` (`--design-system` for a
grocery listing returned a green/orange palette and Rubik: rejected, brand rules win; kept its
chip-wrap and 44px target rules and the pre-delivery checklist).

## 0. What the group shares

- Column `max-w-wide gutter`; openings in `HeroFrame`; sections in `PageSection` (48/64px).
- One product card everywhere: `ShelfCard`. Its action in every grid and rail is the **soft**
  grey button that fills crimson on hover (home look), turning into the green stepper once the
  item is in the basket. Today's listing uses a red outline button: a wall of red. Fixed by a
  local copy of the listing control.
- Department tiles exactly like the home's (pack shot on grey well, name, 3px crimson edge),
  from `departmentShots`. Used on `/shop`, store pages and empty search states.
- Motion: opening text `animate-rise`, opening tiles/photos `animate-settle` in 60ms steps;
  section heads fade (`SectionHead`); grids `Stagger` or first-batch `animate-rise` 40ms steps;
  hover lifts (`card-rise`, `linkCard`), pack-shot zoom 110%, sliding button fills. All with
  `motion-reduce` fallbacks.
- Cut on every page of the group: `TrustStrip`, `ClosingPanel`, `ExploreMore`, the help row
  (the support chat floats on every page), the 3-line "cut-off / receipt / J$" blurb in
  openings (one cut-off line stays where it helps).
- Code ownership: `src/components/shop/listing/*` is a shared folder but only these pages use
  it. To stay inside my files, the listing is **copied** to `src/components/pages/shop/listing/`
  and restyled there; the old folder becomes unused (manager may delete it).

## 1. `/shop`: choose a store

Job: a sender lands from "Start shopping" and must pick where the basket is bought (one store
per order). Today it is a 5,666-item grid of mixed stores plus two trust blocks: cut.

Skeleton (1440 / 375):

```
1440 ┌ crimson HeroFrame lg:min-h-[22rem] ──────────────────────────────┐
     │ h1 + line (cols 1-4)   │ [PriceSmart card] [Gibbo Trading card]  │  cols 5-12
     └────────────────────────────────────────────────────────────────────┘
     Shop by department      (store sub-head) 4 tiles / 16 tiles, 6-up
     Jamaican favourites     rail of 6-up ShelfCards
 375 crimson frame: h1, line, then the two store cards stacked; tiles 3-up; rail swipes
```

1. **Opening: crimson split, store cards.** `HeroFrame tone=crimson`, `lg:min-h-[22rem]`,
   `grid lg:grid-cols-12`. Left `lg:col-span-4`: `heroChip` "One store per basket", h1 "Where
   should we shop for them?", line "Pick a store. Our driver buys everything there and
   delivers it the same day when you order by 3:00 PM." (cut-off from zones, omitted when
   none). Right `lg:col-span-8`: two white cards `grid sm:grid-cols-2 gap-3 sm:gap-4`, each a
   link: store name (`text-h3`), place with MapPin, live count chip (only ≥500, as home),
   4 pack shots (`storeShots`) on grey wells in a 4-up row, strength line, a faux `btn.outline`
   "Shop PriceSmart". `shadow-lift`, hover lifts 4px, wells rise in 40ms steps. Cards
   `animate-settle` 140ms + 60ms. Columns: 375 stacked; 768 two-up under the text; 1024+ split.
   Different from home hero (products right) and from home's white "Pick a store" band (here it
   is the opening, on crimson, beside the question).
2. **Shop by department.** `PageSection`, title "Shop by department", sub "Every aisle in both
   stores." Two groups, each with a small row: store name `text-body font-semibold` + `actionLink`
   "All of Gibbo Trading". Tiles: home tile markup, `grid-cols-3 md:grid-cols-4 lg:grid-cols-6`,
   `gap-2.5 sm:gap-3 lg:gap-4`. Group order: Gibbo (16, the everyday store) then PriceSmart (4).
   Tiles rise in `Stagger`.
3. **Jamaican favourites.** `HomeShelf` (shared, used as is): 6-up rail, soft add buttons,
   "See all" to `/shop/gibbo`.
4. `PageEnd`.

Legacy `/shop?q=…` (old search link, bookmarks): a small Suspense child redirects to
`/search?q=…`; other filter params are ignored. Height target ≈ 2,600px at 1440.

## 2. `/shop/pricesmart`, `/shop/gibbo`: one store

Job: see what this store has and get to the right department fast, or scroll everything.

1. **Opening: utility in a white frame.** `HeroFrame tone=surface`, `lg:min-h-[22rem]` is too
   tall for a utility: use natural height (~15rem). Grid 12: left `lg:col-span-7`: crumb line
   (Shop ›), h1 store name + count chip (`chip`, "5,586 products"), one line (store
   description), the store switch (two `rounded-full` 44px pills, current = crimson fill), the
   find field (`field` + `btn.primary` "Find", max-w-lg). Right `lg:col-span-5`: 4 pack shots
   (`storeShots`) on grey wells, 4-up, `animate-settle`, hidden below lg.
2. **Departments.** `PageSection` "Departments at Gibbo Trading": home tiles, 6-up (PriceSmart's
   4 tiles sit in `lg:grid-cols-4 lg:max-w-[52rem]` so they don't look like a gap).
3. **Everything at the store.** `PageSection` title "Everything at Gibbo Trading": the listing
   (below).

## 3. `/shop/<department>`: the listing

Job: find the item and add it, fast. Pattern = store page's white utility frame (same family,
so the two read as one shop), with department pack shot(s) on the right and the aisle chips as
the frame's last row.

1. **Opening.** White `HeroFrame`: crumb (Shop › Gibbo Trading ›), h1 department name + count
   chip, one line (description), find field. Right at lg: the department's pack shot large on a
   grey well (`departmentShots`), one tile, settle.
2. **Aisle chips** (departments with ≥2 aisles): existing `AisleRow` logic, restyled as kit
   chips: 44px pills, white with hairline, current crimson, counts `text-xs`; wraps to 2 rows
   at lg, scrolls on phones.
3. **Listing.** `mx-auto max-w-wide gutter pt-8 md:pt-10`; lg: left rail 15rem (filters:
   price radios, in-stock, aisles checkboxes; white `card p-5`, sticky), grid right. Grid:
   `grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5`, `gap-3 sm:gap-4`. Toolbar: count
   left, sort select right (`field`-styled select). Phones: sticky toolbar with a "Filters" button
   opening the existing sheet. Load more: `btn.outline` centred + "Showing 24 of 812". Basket
   shortcut tile stays (PriceSmart), restyled: crimson tile. Thin department rail stays.
4. `PageEnd`.

## 4. `/product/<slug>`

Job: decide and add. The stage is the opening (no frame).

1. **Crumb row** (lg) / back link (phones), as today.
2. **Stage + buy box.** 12-col grid: stage `lg:col-span-7` (grey well, `rounded-2xl`, square,
   pack shot at `inset-[12%]`, settle on load); buy box `lg:col-span-5`, sticky, white
   `card p-5 sm:p-7`: aisle chip link, h1 (`font-display text-h2 font-semibold`: a product name
   at text-h1 wraps to four lines; h2 size keeps it to two), size, price `font-display
text-title` (refined from `text-price`: it is the page's one price; 18px beside a 35px name
   reads weak) + J$ helper `text-small text-ink-muted`, unit price, GCT/J$ note `text-xs`, the
   basket control (primary 48px button / stepper), then three facts with `iconDisc`: ask first,
   same-day by 3:00 PM (estimates), where we deliver; and a fourth: receipt photo + door photo.
   The oxblood proof ticket moves out: no oxblood on this page (short page, proof is a line).
3. **About this item.** white `card` under the stage (lg: left column), as today's details,
   kit styles.
4. **Baskets with this item** (when any): basket cards small, as today, restyled.
5. **More from the aisle.** `PageSection` + `HomeRail` of `ShelfCard`s (6-up), steppers with
   the basket quantities.
6. `PageEnd`. Phone add bar (dock) stays.

## 5. `/search`

Job: find by name. Utility: no frame.

1. **Title row.** `pt-6 md:pt-8`: h1 "Search the shop" (`text-h1`, `animate-rise`), then the
   search form: `field` (48px, label sr-only "Search products") + `btn.primary lg` "Search",
   max-w-2xl. Under it the count line (`text-small font-semibold`) "222 results for “rice”".
2. **Baskets that match** (if any): small row of basket link cards (photo 4:3, price tag).
3. **Results grid.** Same grid as the listing without the rail: `grid-cols-2 md:grid-cols-3
lg:grid-cols-5 xl:grid-cols-6`? No: 2/3/4/5 to match card size of the listing. 30 per page,
   name matches first, then in stock first; Load more link (`?q=&page=2`, shows 60, …).
4. **Empty query / no results.** A white `card p-6` message (icon disc, one line, request link),
   then "Shop by department" tiles (both stores, home tiles).
5. `PageEnd`.

## 6. `/baskets`

Job: compare three ready-made baskets and add one.

1. **Opening: centred statement with the baskets in it.** Crimson `HeroFrame`, centred chip
   "One price, packed in Jamaica", h1 "Ready-made baskets", line "Each basket costs less than
   the same items bought one by one." (only when every basket saves). Then in the same frame
   the three basket cards in a row (white, `shadow-lift`): photo 4:3 with crimson price tag,
   name, count + J$, saving in `text-ok`, soft add button (disabled state + note when an item is
   out). 375: cards scroll as a rail; 1024+: 3-up. Cards settle in 60ms steps. This is not the
   `/shop` pattern (split with text left): it is centred text above a row.
2. **What's inside.** `PageSection` "What’s inside" sub "Every item at today’s shop price.":
   three white `card`s, `lg:grid-cols-3`, each a table: name + size, qty, shop price; then
   "Bought one by one", "Basket price", "You save" (green). Rise in `Stagger`.
3. One line under: "Add a gift message at checkout. We print it and hand it over." with Gift
   icon disc.
4. `PageEnd`. Cut: photo-band hero, price board, After you order, Occasions, TrustStrip,
   ExploreMore, ClosingPanel.

## 7. `/baskets/<slug>`

Job: same as a product page, for a basket.

1. Crumb (Baskets › name).
2. **Stage + buy box.** Photo `StockPhoto` 4:3 `rounded-2xl` `lg:col-span-7`; buy box
   `lg:col-span-5` sticky white card: chip "9 items", h1 (`text-h2`), description, price
   `text-title` + was price struck + J$, saving green, add (primary) or the out-of-stock note,
   facts with icon discs: gift note, same-day cut-off, receipt + door photos, monthly link
   (feature flag).
3. **What's inside.** white card list under the stage: thumb, name link, size, × qty, price.
4. **Other baskets.** `PageSection` 2 home basket cards.
5. `PageEnd`.

## 8. Self-review

- Generic-default check: no big-number stats, no eyebrows above every heading, no numbered
  markers, no gradient, no "→" in text. One crimson moment per page (`/shop` and `/baskets`
  openings; listings and product pages have none besides actions, which is right for utility
  pages). No oxblood band in the group.
- Neighbour patterns: home = crimson split with product window; `/shop` = crimson split with
  store cards; store/department = white utility frame; product/basket = stage + buy box, no
  frame; search = plain title row; `/baskets` = centred crimson statement with a row.
- Honesty: counts are live; "5,586 products" only ≥500; savings computed; same-day line is
  "when you order by 3:00 PM", with "Delivery times are estimates" near prices.

## 9. Acceptance checklist

- [ ] Each page's opening as above; h1 once; heads fade; grids rise.
- [ ] `/shop` ≤ 3,000px at 1440; no trust strip anywhere in the group.
- [ ] All cards `ShelfCard` with soft buttons; tiles identical to home.
- [ ] Filters, sort, aisles, paging, find, sheet, basket steppers, add buttons, dock all work.
- [ ] Metadata, JSON-LD, static params, Suspense, `loading.tsx` kept.
- [ ] 375/768/1024/1440 screenshots: no overflow, no orphan words, photos load.
- [ ] tsc, eslint, vitest, prettier green.
