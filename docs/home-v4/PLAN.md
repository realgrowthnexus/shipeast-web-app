# Home v4: the shop window

Owner's brief (January 2, 2027): the home page feels messy, crowded, too colourful and static.
It has too much text, dull department photos, two store boxes "thrown on the page", a search
button that doesn't fit its field, a basket button that is too big, and payment methods shown as
red text pills instead of their real logos. He wants a premium, live-feeling store with less
text and more visuals, redesigned from scratch, and worked in phases: design first, then the
details (hover, opacity, sizes, font, rounding, colours).

## Phase 1: visual decisions

### What is wrong today (audit of the live page at 1440 and 375px)

| #   | Problem                                                                                                         | Where                                                   |
| --- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| 1   | 15 blocks on one page, about 7,400px tall at 1440 and 12,300px on a phone                                       | whole page                                              |
| 2   | Seven colour fields compete: crimson, oxblood, leaf-green band, mango stickers, pink discs, mint bubbles, white | hero cards, Jamaica band, baskets                       |
| 3   | The same promise (receipt, door, USD) is repeated in 6 places                                                   | hero, hero cards, proof, steps, trust strip, closing    |
| 4   | Department photos are dim stock shots of someone else's shop                                                    | Shop by department                                      |
| 5   | Store cards float on the grey page with no band behind them                                                     | The stores we shop at                                   |
| 6   | Text-heavy blocks that nobody shops from                                                                        | Trust strip (6 facts), At a glance ledger, Jamaica band |
| 7   | The search button's 4px corners sit inside a 12px field: the corners don't nest                                 | header                                                  |
| 8   | The basket is a 48px crimson pill, the loudest thing in the header                                              | header                                                  |
| 9   | Six crimson outline "Add" buttons make a red wall under the shelf                                               | shelf                                                   |
| 10  | Payment methods are crimson text pills                                                                          | footer                                                  |

### The idea

**The products are the picture.** A grocery store's best photo is its own stock. The hero and
the department tiles show real cut-out pack shots of what we sell (Grace, Lasco, Excelsior and
the rest, copied into `public/home/`), on clean white and grey. Crimson is the one loud block:
the hero. One oxblood band carries the proof. Everything else is white, grey and ink.

Palette on the home page (all existing roles):

| Role          | Hex       | Job on the page                       |
| ------------- | --------- | ------------------------------------- |
| page          | `#F7F7F7` | the canvas                            |
| surface       | `#FFFFFF` | cards, bands, tiles                   |
| surface-muted | `#F0F0F0` | product wells                         |
| crimson       | `#AE0E31` | the hero, actions, the tile edge      |
| oxblood       | `#4A0B1C` | the strip, the proof band, the footer |
| ink           | `#2B2326` | headings, prices                      |

Dropped from the home page: the leaf-green band, mango stickers and pink icon discs. Leaf stays
only for "Added" on a button.

### Structure blueprint

```
1440px                                           375px
┌ strip: ticker + live cut-off chip ─────────┐   ┌ strip ─────────┐
├ header: logo | search ............ | 👤 | 🧺 ┤   ├ logo   👤 🧺 ☰ ┤
├ aisles row ────────────────────────────────┤   ├ search ────────┤
│ ┌ HERO crimson 7/5 ───────────────────────┐│   │ ┌ collage ─────┐│
│ │ chip, h1, one line,   │  pack-shot      ││   │ └──────────────┘│
│ │ 2 buttons, 3 ticks    │  collage        ││   │ h1, line, btns │
│ └─────────────────────────────────────────┘│   │ promise 2×2    │
│ promise bar: 4 icons in one white bar      │   │ depts 3-col ×4 │
│ Shop by department: 6 × 2 tiles            │   │ stores stacked │
╞ STORES full-width white band: 2 panels ════╡   │ favourites rail│
│ Jamaican favourites: rail with arrows      │   │ baskets rail   │
│ Ready-made baskets: 3 cards                │   │ proof          │
╞ PROOF oxblood full-bleed: receipt + door ══╡   │ steps stacked  │
│ How it works: 3 steps in a row             │   │ FAQ            │
│ FAQ: 2 columns                             │   │ closing        │
│ Closing: crimson 7/5 with photo            │   └ footer ────────┘
└ footer oxblood + real payment logos ───────┘
```

| Section     | Layout pattern                       | Background                        | Container                          | Columns 375 / 768 / 1024 / 1440          | Blocks                                               |
| ----------- | ------------------------------------ | --------------------------------- | ---------------------------------- | ---------------------------------------- | ---------------------------------------------------- |
| Hero        | split 7/5, collage right             | solid crimson, 24px corners       | max-w-wide                         | 1 (collage first) / 1 / 12-col 7+5 / 7+5 | chip, h1, one line, 2 buttons, 3 ticks; 7 pack shots |
| Promise bar | four-up strip inside one card        | surface, 1px line                 | max-w-wide                         | 2×2 / 4 / 4 / 4                          | icon disc + 2 short lines                            |
| Departments | tile grid                            | page                              | max-w-wide                         | 3 / 4 / 6 / 6 (12 tiles)                 | grey well with one pack shot, name, crimson edge     |
| Stores      | two wide panels on a full-width band | surface band, line top and bottom | full-bleed band, max-w-wide inside | 1 / 1 / 2 / 2                            | aisle photo, name, count, 4 pack shots, button       |
| Favourites  | scroll rail with arrow buttons       | page                              | max-w-wide                         | 2.3 / 3.3 / 5 / 6 visible                | the shared product card                              |
| Baskets     | three-card row                       | page                              | max-w-wide                         | rail / 3 / 3 / 3                         | photo, crimson price tag, name, item count, add      |
| Proof       | three framed objects on a dark band  | oxblood, full-bleed               | max-w-wide inside                  | 1 / 2 / 3 / 3                            | receipt, door photo, WhatsApp message                |
| Steps       | three-up row                         | page                              | max-w-wide                         | 1 / 3 / 3 / 3                            | numeral, icon, title, one line                       |
| FAQ         | split 4/8                            | page                              | max-w-wide                         | 1 / 1 / 4+8 / 4+8                        | heading, 2 contact links; 5 questions                |
| Closing     | split 7/5                            | crimson, photo right              | max-w-wide                         | 1 / 1 / 7+5 / 7+5                        | h2, delivery line, cut-off, 2 buttons                |

Cut from the home page (they stay on their own pages): the three cards under the hero, the
trust strip, "At a glance", the Jamaica band, the gift-note band (now one line in the baskets
header) and the fourth step.

Why this beats the competitors' pages: grocerylistjamaica and revvcouriers open on text and
forms. This opens on the food itself, lets a sender pick a store and a department in two taps,
and keeps the proof, the one thing nobody else has, as the single dark moment.

## Phase 2: build

One file per section in `src/components/home/`; the page composes them. Curated pack shots live in
`src/lib/home-picks.ts` with files in `public/home/`; a pick whose department is missing is skipped.

## Phase 3: details

| Element                   | Size                                           | Corners                           | Colour                                                 | Hover / focus / press                                            | Motion                                |
| ------------------------- | ---------------------------------------------- | --------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------- | ------------------------------------- |
| Search field              | 48px high (44 on phones)                       | 12px                              | surface, 1px line-strong                               | border ink-muted; focus crimson + soft ring                      | 150ms colour                          |
| Search button             | 40px inside a 4px inset                        | 8px (12 − 4, so the corners nest) | crimson, on-dark                                       | colour slides to crimson-deep                                    | 250ms slide                           |
| Basket                    | 44px, icon + count badge; "Basket" from 1280px | 12px                              | ghost: ink text, surface-muted on hover; badge crimson | hover fill surface-muted                                         | 150ms                                 |
| Hero                      | min 480px at 1024+                             | 24px                              | crimson                                                | buttons: white → blush slide                                     | pack shots settle in once, 60ms apart |
| Hero buttons              | 48px, 14px semibold                            | 12px                              | white on crimson; outline blush                        | slide fill, 1px press                                            | 250ms                                 |
| Promise icons             | 40px disc                                      | full                              | surface-muted disc, crimson icon                       | none (not links)                                                 | none                                  |
| Department tile           | square well                                    | 16px card, 12px well              | surface card, line border                              | lift 2px, shot scales 1.06, crimson 3px edge grows left to right | 400ms hover ease                      |
| Store panel               | photo 5:4                                      | 20px                              | surface                                                | photo scales 1.04; button slides                                 | 400ms                                 |
| Product card              | as shop                                        | 16px                              | surface                                                | lift; add button soft grey → crimson slide                       | 250ms                                 |
| Add button (shelf)        | 44px                                           | 12px                              | surface-muted, ink; added: leaf                        | crimson slide, text on-dark                                      | 250ms                                 |
| Price tag on basket photo | 32px                                           | full                              | crimson, on-dark                                       | none                                                             | none                                  |
| Rail arrows               | 44px circle                                    | full                              | surface, line, ink                                     | crimson fill; disabled at the ends (40% opacity)                 | 150ms                                 |
| Section headings          | text-title, semibold                           | none                              | ink                                                    | none                                                             | one reveal per heading                |
| Section gap               | 48px phones, 64px desktop                      | none                              | none                                                   | none                                                             | none                                  |
| Payment marks             | 36px-high white chips                          | 8px                               | brand colours                                          | none                                                             | none                                  |

Reduced motion: no settle, no scale, no reveal; colour changes only.

## Acceptance checklist

- [x] At most 10 blocks between header and footer; phone page under 8,000px.
- [x] No leaf band, mango sticker or pink disc on the home page.
- [x] Department tiles and the hero show real pack shots, all loaded, no broken images.
- [x] Store panels sit on a full-width band.
- [x] Search button corners nest inside the field; the basket is 44px and quiet.
- [x] Footer shows PayPal, Visa, Mastercard and American Express marks.
- [x] 44px targets, visible focus, AA contrast, reduced motion honoured, no sideways scroll at 375.
- [x] `npm run check` green; screenshots at 375, 768, 1024 and 1440 reviewed.

## Agents used (owner asked for several)

- Fresh-eyes audit: ranked the ten worst problems; its calls adopted here: steps merged into the
  proof band, closing block replaced, basket crimson only when it holds items.
- Photo curation: 80 department pack shots, 8 hero and 12 favourites checked by eye on contact
  sheets; only about 5% of store photos are true cut-outs, so the hero shows them on white tiles.
- Payment marks: `src/components/site/payment-marks.tsx`, brand roles in `globals.css`.

Left for later: the Pharmacy Pack photo is soft; replace it when a sharper one is registered.
