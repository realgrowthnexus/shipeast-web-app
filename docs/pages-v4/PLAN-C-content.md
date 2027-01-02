# Pages v4, group C: content and help pages

Owner's ask (January 2, 2027): every page follows home v4 (`docs/PAGE-RULES.md`). This group is
the pages a sender reads or uses to get help: guides, contact, item requests, tracking, policies,
photo credits, the 404 and maintenance. Skills loaded: `frontend-design` (two passes below) and
`ui-ux-pro-max` (its design-system suggestion of green, orange and Rubik was rejected: brand
rules; kept from it: step indicators for the tracker, loading then success feedback on every
form, `max-w-prose` and `leading-relaxed` for reading).

## 0. What is wrong today (before shots, code read)

| Page           | Problem                                                                                                                       |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| /blog          | Oxblood banner as the opening; TrustStrip and ExploreMore stacked at the end; old spacing                                     |
| /blog/[slug]   | Cover is a laptop and phone (banned); pink tip boxes (`surface-selected` as a field); TrustStrip                              |
| /contact       | Photo hero, oxblood WhatsApp card, a second photo beside the form, 5 shortcuts, TrustStrip, ExploreMore: 7 blocks for one job |
| /request       | Photo hero, steps, form, ideas grid, StoresWeShop (shop only) and ExploreMore: the form is the 3rd block                      |
| /track         | Old PageIntro; OrderJourney (now `/how-it-works` and `/track/[token]` only, and it uses banned leaf colours); TrustStrip      |
| /track/[token] | Vertical timeline squeezed in a 20rem column; proof photos small; crimson gift box competes                                   |
| /legal/[slug]  | Old PageIntro; no contents list; no breadcrumb                                                                                |
| /photo-credits | 40 text-only cards: nothing shows which photo is meant                                                                        |
| 404            | Crimson split with a stock photo of a trolley; category list as text rows                                                     |
| /maintenance   | Bare wrench and text on the grey page                                                                                         |

## 1. Structure blueprint

Openings across the group (PAGE-RULES §3, no two neighbours alike, none like the home hero):

| Page           | Opening pattern                                                | Frame               | Height                 |
| -------------- | -------------------------------------------------------------- | ------------------- | ---------------------- |
| /blog          | Editorial: title row, then a featured guide beside two smaller | HeroFrame `none`    | content (~34rem at lg) |
| /blog/[slug]   | Centred article header, then one framed photo                  | HeroFrame `none`    | header ~14rem + photo  |
| /contact       | Crimson split: h1 + three channels left, the form card right   | HeroFrame `crimson` | content (~34rem at lg) |
| /request       | Utility: plain title row, the form at once                     | none                | title row              |
| /track         | Centred statement on white with the find form                  | HeroFrame `surface` | `lg:min-h-[22rem]`     |
| /track/[token] | Utility: order title row with status pill                      | none                | title row              |
| /legal/[slug]  | Utility document title row                                     | none                | title row              |
| /photo-credits | Utility title row                                              | none                | title row              |
| 404            | Centred statement on crimson with the shop search              | HeroFrame `crimson` | `lg:min-h-[22rem]`     |
| /maintenance   | Centred statement on white                                     | HeroFrame `surface` | `lg:min-h-[24rem]`     |

All columns: `mx-auto max-w-wide gutter`. All gaps: `PageSection` (48/64px), `Band`, `PageEnd`.

### 1.1 /blog (Guides)

Job: a sender researching "how do I send groceries home" picks one guide and reads it. Cut:
the oxblood banner, TrustStrip, ExploreMore.

```
1440                                         375
Home › Guides                                Home › Guides
h1 Guides for sending groceries home         h1
one line                                     line
┌ featured 7/12 ────────┐ ┌ small 5/12 ──┐   ┌ featured ───┐
│ photo 16:10           │ │ photo │ title │   │ photo 16:10 │
│ category, h2 title    │ ├───────┼───────┤   │ title, 2 ln │
│ 2 lines, meta         │ │ photo │ title │   └─────────────┘
└───────────────────────┘ └──────────────┘   small ×2 (photo 4:3 left)
More guides: 3-up grid of link cards         1 column
Next step card: text | 2 buttons             stacked
```

| Section     | Pattern                   | Bg                | Columns 375/768/1024/1440 | Blocks                                                                                                                                                                                               |
| ----------- | ------------------------- | ----------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Breadcrumb  | small line                | page              | 1                         | Home › Guides                                                                                                                                                                                        |
| Opening     | editorial: featured + two | page, cards white | 1 / 1 / 7+5 / 7+5         | title row (h1 + line); featured card (photo 16:10, category, `text-h2` title, answer clamped to 2 lines, date + min read); 2 small cards (photo 4:3 at 40% width, category, `text-body` title, meta) |
| More guides | three-card row            | page              | 1 / 2 / 3 / 3             | 3 link cards: photo 16:10 + category + h3 + 2 lines + meta                                                                                                                                           |
| Next step   | one wide card, split      | surface card      | 1 / 1 / 2 / 2             | h2 "Ready to fill a basket?", one line, primary "Start shopping", outline "Ready-made baskets"                                                                                                       |

Data: `POSTS` (6 guides). Why: a reader sees three real guides at once, like a magazine front,
instead of a dark banner; the end sends them to the shop, not to more chrome.

### 1.2 /blog/[slug] (one guide)

Job: answer the question fast (the short answer first), then read at ease, then shop. Cut:
TrustStrip; the 21:9 laptop cover. Keep: BlogPosting + FAQPage JSON-LD, metadata, the contents
list, the FAQ, related links.

```
1440                                              375
Home › Guides › title                             crumbs
        chip: category                            chip
   h1 centred, max 22ch                           h1 left? no: centred
   By the ShipEast team, date, 6 min read         meta
┌ photo 21:9 rounded-2xl, in the column ───────┐  photo 16:10
├ article 8/12 (≤ 70ch) ───────┐ ┌ aside 4/12 ─┐  short answer card
│ short answer card            │ │ In this     │  body
│ h2, p, lists, tip cards      │ │ guide (toc) │  FAQ
│ Questions people ask (FAQ)   │ │ crimson     │  related chips
│ related chips                │ │ start card  │  start card (crimson)
└──────────────────────────────┘ └ sticky ─────┘
More guides: 3-up                                 1 column
```

| Section     | Pattern                       | Bg                   | Columns           | Blocks                                                                                         |
| ----------- | ----------------------------- | -------------------- | ----------------- | ---------------------------------------------------------------------------------------------- |
| Header      | centred statement, no frame   | page                 | 1                 | category chip, h1 (`max-w-[22ch]`), meta row                                                   |
| Photo       | framed photo                  | rounded-2xl          | 1                 | cover 16:10 phones, 21:9 from md, preloaded                                                    |
| Article     | reading column + sticky aside | page; cards white    | 1 / 1 / 8+4 / 8+4 | short answer card; body blocks; tip cards (grey well, icon disc); FAQ accordion; related chips |
| Aside       | sticky, lg only for toc       | white card + crimson | stacked           | "In this guide" list; crimson "Start shopping" card (the page's one crimson moment)            |
| More guides | three-card row                | page                 | 1 / 2 / 3 / 3     | the other guides, 3 link cards                                                                 |

Covers: two covers break the photo rule (laptop, a phone call). A group-owned map
(`src/components/blog/cover.ts`) shows `homeBags` for "How to send groceries" and `whyFamily` for
"Elderly parents"; the share card and JSON-LD use the same map. Manager request: move it into
`src/lib/blog/posts.ts` and delete the map.

### 1.3 /contact

Job: reach a person fast. WhatsApp first (the quickest), then email, then phone; or write.
Cut: photo hero, the second photo, TrustStrip, ExploreMore, one of five shortcuts.

```
1440                                              375
Home › Contact us                                 crumbs
┌ crimson frame ─────────────────────────────────┐ ┌ crimson ────┐
│ h1 Talk to a person    │ ┌ white form card ──┐ │ │ h1, line    │
│ one line               │ │ Send us a message │ │ │ 3 channels  │
│ [WA] WhatsApp  number  │ │ name | email      │ │ │ hours line  │
│ [@ ] Email     address │ │ topic | order no  │ │ │ form card   │
│ [☎ ] Call      number  │ │ message           │ │ └─────────────┘
│ hours line             │ │ [Send message]    │ │
└────────────────────────┴─┴───────────────────┴─┘
Quick answers: 4 link cards (icon disc, title, line, arrow)   1 / 2 col
```

| Section       | Pattern            | Bg                                      | Columns           | Blocks                                                                                                                                                                                                                                       |
| ------------- | ------------------ | --------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Opening       | crimson split 5/7  | crimson; form card white, `shadow-lift` | 1 / 1 / 5+7 / 5+7 | h1 "Talk to a person", line; 3 channel rows on `crimson-deep` panels (WhatsApp with the official logo on white disc, email, phone `tel:`), hours line "9:00 AM to 5:00 PM, Monday to Saturday, Jamaica time"; form card (h2, note, the form) |
| Quick answers | four-up link cards | page, white cards                       | 1 / 2 / 4 / 4     | Track an order, Delivery areas and fees, Out-of-stock items, Cancelling and refunds; link "All questions"                                                                                                                                    |

Form: unchanged server action (zod, bot trap `website`, flood limit, saved to
`contact_messages`), new group-owned copy of the client form in `pages/help/contact-form.tsx`
with a kit submit button (`btn.primary btn.lg`, spinner, `aria-busy`). Success replaces the
form with a calm confirmation card. Hours: no setting holds them yet, so the same 9 to 5,
Monday to Saturday line as the business JSON-LD (Derion's December 8 answer); manager request:
one `site.hours` constant.

### 1.4 /request

Job: "I can't find the brand my mother uses": ask at once. Cut: photo hero, StoresWeShop,
ExploreMore, the separate ideas section (it becomes chips beside the form).

```
1440                                              375
Home › Request an item                            crumbs
h1 Can't find it in the shop?   line              h1, line
┌ form card 7/12 ────────────┐ ┌ aside 5/12 ────┐  form card
│ item, brand and size       │ │ What happens   │  what happens next
│ qty | store                │ │ 1 You ask      │  ideas chips
│ budget | parish            │ │ 2 We price it  │
│ name | email               │ │ 3 You accept   │
│ [Send request]             │ │ You can ask for│
└────────────────────────────┘ │ chips ×6       │
                               └ sticky ────────┘
```

| Section | Pattern                 | Bg          | Columns           | Blocks                                                                                                                                                                     |
| ------- | ----------------------- | ----------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title   | utility title row       | page        | 1                 | h1, one line                                                                                                                                                               |
| Work    | split 7/5, sticky aside | white cards | 1 / 1 / 7+5 / 7+5 | form card (or, when item requests are off, the message card with Contact and WhatsApp buttons); aside card: 3 numbered steps (a real sequence) and 6 idea chips with icons |

### 1.5 /track

Job: get to the order with the number and email. Two fields stay: the email is what keeps an
order private (`findOrderToken`), so "one big field" becomes one big row. Cut: PageIntro,
OrderJourney (§10), TrustStrip, ExploreMore.

```
1440                                          375
Home › Track an order                         crumbs
┌ white frame, centred, min-h 22rem ──────┐   ┌ white frame ─┐
│ icon disc                                │   │ h1, line     │
│ h1 Track an order                        │   │ order no     │
│ line: link in your email, or…            │   │ email        │
│ [order number] [email]  [Find my order]  │   │ [Find]       │
│ preview orders (demo only), as chips     │   └──────────────┘
└──────────────────────────────────────────┘
What the link shows: 3 cards (icon, title, line)   1 col
help line: no email? contact us
```

| Section       | Pattern           | Bg          | Columns       | Blocks                                                                          |
| ------------- | ----------------- | ----------- | ------------- | ------------------------------------------------------------------------------- |
| Opening       | centred statement | white frame | 1             | icon disc, h1, line, form row (2 fields + button from md), demo chips           |
| What it shows | three-card row    | page        | 1 / 3 / 3 / 3 | Every step / The till receipt / The photo at the door: icon disc + title + line |

### 1.6 /track/[token] and /photos

Job: "where is it now, and show me". Live status first, proof big, the list last.

```
1440                                              375
h1 Order SE-10428 [Out for delivery]              h1, pill
For Marcia Campbell, Morant Bay, St. Thomas ·     meta rows
┌ status card ───────────────────────────────┐    status card
│ current sentence (text-h3)      driver     │    vertical stepper
│ ●──●──●──●──◉──○──○  7 stages, times       │
└────────────────────────────────────────────┘
╞ OXBLOOD band: text 5 | receipt frame | door ╡   band: text, 2 frames
Items card 8/12            | gift / swaps 4/12    items, gift, swaps
```

| Section | Pattern                       | Bg             | Columns                           | Blocks                                                                                                          |
| ------- | ----------------------------- | -------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Title   | utility title row             | page           | 1                                 | h1 + StatusPill, recipient and delivery-day rows, preview/outcome alert                                         |
| Status  | one card with a stepper       | white card     | vertical < md, horizontal from md | current sentence, 7 stages with icons and times, driver line                                                    |
| Proof   | framed objects on a dark band | oxblood `Band` | 1 / 5+7 / 5+7 / 5+7               | h2 "The receipt and the door", received-by line, "Full size" link; two white frames (3:4) or honest empty slots |
| Items   | list card + side cards        | white cards    | 1 / 1 / 8+4 / 8+4                 | items with outcomes and swaps, refund line; gift message card; swap rule card                                   |

The stepper is new and group-owned (`pages/help/track-stepper.tsx`): it reuses
`TRACKER_STAGES`, `trackerIndex`, `ORDER_STATUS`; done = crimson disc with a check, current =
white disc with a crimson ring and a `live-dot`, next = grey. It carries the OrderJourney's job
on this page (§10) with the real order's state, so the generic OrderJourney is not repeated under
it. `TrackingTimeline`, `ProofSlot` and `ItemOutcome` stay as they are (the account page and admin
import them); the tracking page uses new group-owned frames and keeps `ItemOutcome`.

/photos: utility: back link, h1, two framed figures (md: 2 columns), `btn.outline` Download.

### 1.7 /legal/[slug]

Job: read a policy, find a clause. Cut: nothing to cut; add a breadcrumb and contents.

```
1440                                              375
Home › Terms of service                           crumbs
h1, summary, Last updated July 31, 2026           h1, summary, date
┌ aside 3/12 sticky ┐ ┌ document card 9/12 ──┐    policy chips (scroll row)
│ On this page      │ │ draft alert          │    document card
│ Other policies    │ │ h2 + paragraphs      │
└───────────────────┘ │ questions? email     │
                      └──────────────────────┘
```

Sections get ids from their headings. Phones: the other policies as a chip row above the
document; "On this page" only from lg (short documents).

### 1.8 /photo-credits

Utility title row, then a 2 / 3 / 4 column grid of small credit cards, each with the photo as a
3:2 thumbnail (`StockImage`, lazy, `photo-loading`), the alt text as the title, "Photo by" link
and a `chip` for where it is used. Visible alt means the thumbnail is `alt=""`.

### 1.9 404

Crimson centred statement (h1 "We can't find that page", one line, the shop search in its
`onDark` tone, "Go to the home page" outline-on-dark), then the home's own department tiles
(`HomeDepartments`, 12 real pack shots) so people get shopping again. Group-owned copy
(`pages/help/not-found.tsx`); the shared `NotFoundContent` stays for the root 404.

### 1.10 /maintenance

White centred statement: icon disc, h1 "We'll be back soon", one line (orders already placed
are still shopped and delivered), WhatsApp button (primary, official logo) and email (outline).

## 2. Detail (all pages)

- Type: h1 `font-display text-h1 font-semibold text-balance` (max 18ch, 22ch on articles);
  section titles via `SectionHead`; card titles `text-body font-semibold` (featured `text-h2`,
  guide grid `text-h3`); body `text-small` / `text-body`; articles and policies `text-body
leading-relaxed` under 70ch; meta `text-xs`/`text-small text-ink-muted`; chips `text-xs
font-semibold`. No bold above 600, no uppercase, no hand tracking.
- Kit: `btn.*`, `actionLink`, `arrow`, `linkCard`, `card`, `photoZoom`, `iconDisc`, `chip`,
  `heroChip`, fields through `Field`/`Input` (48px, crimson focus ring).
- Colour: grey page, white cards, one crimson moment per page (contact opening, 404 opening,
  article start card; elsewhere only buttons), one oxblood band at most (tracking proof). No
  `surface-selected` fields, no leaf or mango.
- Shape: openings and big panels `rounded-2xl`, cards `rounded-xl`, wells `rounded-lg`, buttons
  and fields `rounded-md`, chips `rounded-full`.
- Hover: link cards lift 4px (`card-rise`), photos zoom 105% over 700ms, names turn crimson
  (200ms), arrows nudge; buttons slide their fill; contents links grey fill. Focus: the global
  ring (blush on dark via `on-dark-focus`). Pressed: 1px.
- Motion: the opening text `animate-rise`; opening cards `animate-settle` at 60ms steps (blog
  featured + two, contact form card, tracking frames use `Reveal`); headers fade (in
  `SectionHead`); grids `Reveal delay={i * 0.08}` up to 6 items. Reduced motion: `motion-reduce:`
  on every transform; `Reveal` already respects it; no-JS via the shell's `[data-reveal]` rule.
- Photos: at most two stock photos per page (blog index shows the guide covers: they are the
  content, each a link). Every well has an aspect ratio and the pulse.
- Accessibility: one h1; headings in order; forms keep labels above fields and errors under
  them; `aria-current` on the current policy; the stepper is an `<ol>` with "current step" for
  screen readers; 44px targets; decorative images `alt=""`.

## 3. Self-review (pass two)

- Generic defaults removed: no eyebrow above every heading (only the article's category chip,
  which is information); no numbered markers except the two real sequences (request steps,
  tracker); no photo hero on three help pages in a row; no middle-dot meta strings (meta uses
  spaced items); no arrow glyphs in text (lucide icons).
- Boldness in one place per page: blog = the featured guide; article = the photo; contact = the
  crimson split with the form on it; track = the find row; tracking = the oxblood proof band.
- Against PAGE-RULES: openings use HeroFrame or a utility title row; spacing from PageSection,
  Band, PageEnd; §10 sections removed where they do not belong (TrustStrip, StoresWeShop,
  OrderJourney on /track, ExploreMore repeated on every page).
- Honesty: no counts, ratings or response-time promises beyond the existing "within one working
  day"; same-day wording untouched here (the guides' text is in `lib/blog`, not changed).

## 4. Acceptance checklist

- [ ] Every page in the group opens with the pattern in §1 and none repeats its neighbour's.
- [ ] 48/64px between sections everywhere; no doubled padding.
- [ ] One crimson moment and at most one oxblood band per page.
- [ ] Buttons, cards, chips and fields from the kit; no `surface-selected` fields, no leaf.
- [ ] Contact form: validation errors under fields, bot trap, flood limit, saved message, preview
      notice in demo mode. Request form: same. Track form: finds an order, shows the error.
- [ ] Tracking pages work with demo tokens and live tokens; AutoRefresh while moving; Suspense
      and `loading.tsx` kept; noindex kept.
- [ ] Blog: metadata, OG image, BlogPosting and FAQPage JSON-LD, Blog JSON-LD on the index,
      breadcrumbs data on every page.
- [ ] Legal: `generateStaticParams`, metadata, draft alert, anchors.
- [ ] Screenshots at 375, 768, 1024, 1440 reviewed with photos loading: no overflow, no orphan
      words, no empty gaps.
- [ ] `tsc`, `eslint`, `vitest`, `prettier` clean for the group's files.
