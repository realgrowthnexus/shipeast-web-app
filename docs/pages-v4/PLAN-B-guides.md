# Pages v4, group B: the guide pages

Owner: group B agent. Pages: `/how-it-works`, `/delivery`, `/faq`, `/about`, `/gifts`, `/monthly`.
Rules: `docs/PAGE-RULES.md` (every checklist item), `CLAUDE.md`, `docs/BRAIN.md`. Reference: home
v4 (`src/components/home/*`). Kit: `src/components/ui/kit.ts`, `page-section.tsx`.

Skills: `frontend-design` (two passes below) and `ui-ux-pro-max` (`--design-system` for a grocery
delivery service: it proposed green/amber, Rubik/Nunito Sans. **Rejected**: brand colours and
Figtree/Bricolage are fixed. Kept: flat style, 150-300ms hovers, no emoji, 375/768/1024/1440
checks, tables scroll or turn into rows on phones, empty search shows a next step).

## 0. Shared decisions for all six pages

- Column `mx-auto max-w-wide gutter`; openings in `HeroFrame`; sections in `PageSection`
  (48/64px); one crimson moment at most; one oxblood band at most (only `/about`, via AtAGlance).
- Type: h1 `font-display text-h1 font-semibold text-balance max-w-[18ch]`; section titles via
  `SectionHead`; card titles `text-body font-semibold`; body `text-small`/`text-body`; no weights
  above 600, no eyebrows, no uppercase.
- Buttons, cards, chips, fields, icon discs only from `kit.ts`. Photos only through `StockPhoto`,
  at most two per page (one exception flagged in /gifts), every well with a fixed aspect and
  `photo-loading`.
- Motion: opening text `animate-rise`, opening photo/tiles `animate-settle` (60ms steps); section
  heads fade (`SectionHead`); grids `Stagger`/`StaggerItem` (≤6); cards `card-rise` via
  `linkCard`; every transform has `motion-reduce:` off. No CSS `scroll-reveal`, no parallax.
- Breadcrumb: `PageBreadcrumb` as a small line above each opening (guide pages).
- Cut everywhere: `TrustStrip`, `StoresWeShop`, `HomeClosing` (crimson closing), `CtaBand`,
  `PhotoFeature`, the old `Section`/`SectionHeader`/`GuideHero`/`PhotoHero`, all eyebrows.
- The end: `ExploreMore` (4 links) on the four info pages; the two buying pages (`/gifts`,
  `/monthly`) end with their own next step and `PageEnd`.
- Neighbour openings (nav order baskets → gifts → monthly → how-it-works → delivery → track →
  faq; about in the footer): gifts = crimson stacked (text row, then 4 photo tiles); monthly =
  crimson centred statement, no picture; how-it-works = oxblood editorial split with a framed
  photo; delivery = white split with parish chips and a framed photo; faq = white centred
  statement with topic chips; about = full photo band under a 65% oxblood overlay. None repeats
  the home's crimson split with product tiles.

## 1. `/how-it-works` (today ~8,900px at 1440 → target ≤ 5,000px)

Job: a first-time sender sees, in one scroll, what happens after paying and what proof arrives.
Cut: the ink photo hero and crimson jump-nav, the seven-row two-lane journey, the oxblood timing
band, StoresWeShop, AtAGlance, HomeClosing, the mini receipt.

| #   | Section                      | Pattern / background                                                                      | Columns 375 / 768 / 1024 / 1440                   | Blocks, data, copy                                                                                                                                                                                                                                                                                                                                                                                      |
| --- | ---------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Opening                      | `HeroFrame tone="oxblood"`, editorial split 7/5, `lg:min-h-[26rem]`                       | 1 / 1 / 7+5 / 7+5 (photo under the text below lg) | h1 "Follow one order from your phone to their door"; line (on-oxblood-muted); `btn.onDark lg` Start shopping, `btn.outlineOnDark lg` Track an order; `CutoffNote tone="onDark"` (live). Right: framed photo `homeStepToDoor` (bags at the door) `aspect-[4/3] lg:aspect-[4/5]`, `rounded-xl`, with a floating white status card (Out for delivery, Paid 9:12 AM, Shopped 11:48 AM from `EXAMPLE_TIMES`) |
| 2   | Order timeline               | `OrderJourney` (shared) shown as a white card in the column: wrapper `rounded-2xl border` | 1 / 1 / 6-up / 6-up                               | 6 tracker stages, numbered (a real sequence)                                                                                                                                                                                                                                                                                                                                                            |
| 3   | Two photos                   | `PageSection` split 7/5                                                                   | 1 / 1 / 7+5                                       | Left: grey well with `ProofPair` (straight, no tilt) from the example basket's first 3 lines. Right: 2 white cards (iconDisc + title + 1 line + when/where line). Title "Two photos on every order"                                                                                                                                                                                                     |
| 4   | Out of stock                 | `PageSection`, three-card row                                                             | 1 / 3 / 3 / 3                                     | One card per `SUBSTITUTION_RULES`; "Ask me first" wears a "Default" chip and a crimson border (chosen option); each shows the `OutcomeTag` the tracker uses. Title "If a shelf is empty, you decide"                                                                                                                                                                                                    |
| 5   | Your family installs nothing | One big white card split 7/5, photo right (like the home delivery card)                   | 1 / 1 / 7+5                                       | h2, one line, `SmsPreview` with the 2 example WhatsApp messages, 3 tips (phone, landmark, gift note) as icon rows. Photo `hiwFamilyDoor`                                                                                                                                                                                                                                                                |
| 6   | When it arrives              | `PageSection`, two cards                                                                  | 1 / 2 / 2 / 2                                     | Card A: cut-off (live) as two tiles "Paid before 3:00 PM: same day" (grey) / "after: next day" (white), parish fees `formatFee`, bank-transfer line, link to /delivery. Card B: "If nobody is home", 3 numbered steps from the delivery policy, link to the policy                                                                                                                                      |
| 7   | Questions                    | `HomeQuestions` (shared) with `HOW_IT_WORKS_FAQ_IDS`                                      | 1 / 1 / 4+8                                       | FAQPage JSON-LD comes with it                                                                                                                                                                                                                                                                                                                                                                           |
| 8   | Keep exploring               | `ExploreMore current="/how-it-works"`                                                     | 1 / 2 / 4 / 4                                     | —                                                                                                                                                                                                                                                                                                                                                                                                       |

Keep: `HowTo` JSON-LD, metadata. Files: rewrite `hiw-hero.tsx`, new `hiw-proof.tsx`,
`hiw-substitutions.tsx`, `hiw-family.tsx`, `hiw-timing.tsx` in the kit look; delete
`hiw-journey.tsx` and `mini-receipt.tsx` (no longer used).

## 2. `/delivery`

Job: "Do you reach Mum's community, what does it cost, when will it come?" Answered from live
data. Cut: crimson GuideHero, big parish cards, the parish photo story, the oxblood "delivery
day" band (the timeline belongs to /how-it-works), OrderJourney, CtaBand.

| #   | Section                                      | Pattern / background                                      | Columns                                     | Blocks                                                                                                                                                                                                                                                                                                                                                                                             |
| --- | -------------------------------------------- | --------------------------------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Opening                                      | `HeroFrame tone="surface"`, split 7/5, `lg:min-h-[24rem]` | 1 / 1 / 7+5                                 | `chip` with JamaicaFlag "Delivering in {parishes}"; h1 "Delivery areas and fees"; line; `CutoffNote` (live); parish chips as 44px anchor links to each parish's fee card ("St. Thomas, USD$x to USD$y"). Right: framed photo `jmKingstonHills` `aspect-[4/3]`, `rounded-xl`                                                                                                                        |
| 2   | Fees by community                            | `PageSection`, one white card per active parish           | card full width; list 1 / 2 / 3 / 3 columns | Card head: parish (h3), speed chip, cut-off, minimum order. Communities with areas: a search field (client, `field`, label above) filtering a hairline list: name left, USD fee right (`areaFeeCents`, live rate), J$ fee as `text-xs` helper. No match: "No community called … in St. Thomas. Message us and we'll tell you if we can reach it" + link. Parishes without areas: one flat-fee line |
| 3   | When it arrives                              | `PageSection`, three-card row                             | 1 / 3 / 3 / 3                               | iconDisc cards: order by the cut-off (same-day delivery when you order by 3:00 PM; estimates), hours 9:00 AM to 5:00 PM, Sundays and public holidays (ask 24 hours ahead). Bank-transfer note under                                                                                                                                                                                                |
| 4   | At the door                                  | `PageSection`, two cards                                  | 1 / 2 / 2 / 2                               | Card A "If nobody is home" (3 numbered steps). Card B "Three things that help the driver" (landmark, phone, someone home; icon rows). Link: delivery policy                                                                                                                                                                                                                                        |
| 5   | More parishes later (only if inactive zones) | `PageSection`, chip row                                   | wraps                                       | Chips of coming parishes + "Ask about your parish"                                                                                                                                                                                                                                                                                                                                                 |
| 6   | Questions                                    | split 4/8 (own `GuideQuestions`)                          | 1 / 1 / 4+8                                 | Delivery FAQs in white card accordion; link "All questions"                                                                                                                                                                                                                                                                                                                                        |
| 7   | Keep exploring                               | `ExploreMore`                                             |                                             |                                                                                                                                                                                                                                                                                                                                                                                                    |

Keep: `Service` JSON-LD with offers, metadata.

## 3. `/faq`

Job: find one answer fast. Cut: crimson hero, sticky grey topic bar, eyebrow counts, the help
card's laptop photo (laptops are banned), TrustStrip.

| #   | Section                                                                                                          | Pattern                                                           | Columns     | Blocks                                                                                                                                        |
| --- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Opening                                                                                                          | `HeroFrame tone="surface"`, centred statement, `lg:min-h-[22rem]` | centred     | h1 "Questions and answers"; one line; topic chips (kit `chip`, 44px, with counts) that jump to each group                                     |
| 2-7 | One section per group (Ordering, Payment, Substitutions, Delivery, Refunds, Account; only groups with questions) | `PageSection` split 4/8                                           | 1 / 1 / 4+8 | Left: iconDisc + h2 group + "n questions"; right: white card holding the gliding `FaqAccordion` (same as home)                                |
| 8   | Ask a person                                                                                                     | One white card, centred row                                       | 1 / 2       | iconDisc, h2 "Still stuck? Ask a person", line; `btn.primary` WhatsApp (live number) and `btn.outline` email; link "All the ways to reach us" |
| 9   | Keep exploring                                                                                                   | `ExploreMore`                                                     |             |                                                                                                                                               |

Keep: FAQPage JSON-LD of all questions.

## 4. `/about`

Job: "Who are these people, and can I trust them with my family?" Cut: the "bearer" dictionary
hero (poster type is banned), StoresWeShop, the country-road band, the long do/don't lists,
HomeClosing.

| #   | Section                 | Pattern                                                                                                                                                                                         | Columns             | Blocks                                                                                                                                                                                                                                              |
| --- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Opening                 | Photo band: `HeroFrame tone="none"`, `companyGrocer` photo full frame under a flat `bg-oxblood` overlay at 65% (white text ≥ 5:1 even over a white pixel), text bottom-left, `lg:min-h-[28rem]` | 1 / 1 / text 7 cols | h1 "A St. Thomas courier, shopping for your family"; line naming the company; `btn.onDark` Start shopping, `btn.outlineOnDark` Company details                                                                                                      |
| 2   | Our story               | `PageSection` editorial split 5/7                                                                                                                                                               | 1 / 1 / 5+7         | Left: h2 "Errands are what we do" + 2 short paragraphs. Right: two white cards side by side: "What we do" (4 check rows) and "What we never do" (4 rows)                                                                                            |
| 3   | ShipEast at a glance    | `AtAGlance` (shared; only here), the page's one oxblood band                                                                                                                                    |                     | live ledger                                                                                                                                                                                                                                         |
| 4   | Who you're dealing with | `PageSection` split 7/5, id `company-details`                                                                                                                                                   | 1 / 1 / 7+5         | Details card (registered name, TRN, registered address, based in, delivering in, owner, website; rows hidden when empty). Contact card: email, phone, WhatsApp as 44px rows with icon discs; `btn.primary` Contact us, `btn.outline` Track an order |
| 5   | Keep exploring          | `ExploreMore`                                                                                                                                                                                   |                     |                                                                                                                                                                                                                                                     |

## 5. `/gifts`

Job: send something for a day they can't be there. Cut: PhotoHero, the 2×2 giant occasion
photos with h2-size titles, the gift-card photo, the Easter bun section, the oxblood Christmas
band, TrustStrip, CtaBand.

| #   | Section                   | Pattern                                                                                                                                        | Columns                | Blocks                                                                                                                                                                                                                                                                                      |
| --- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Opening                   | `HeroFrame tone="crimson"`, stacked: text row, then a four-up strip of framed photo tiles (white tiles with `shadow-lift`), `lg:min-h-[26rem]` | tiles 2 / 4 / 4 / 4    | h1 "Gifts for the days you can't be there"; line; `btn.onDark lg` See gift baskets, `btn.outlineOnDark lg` Start shopping. Tiles: Christmas, Birthdays, Back to school, New baby (`giftChristmas`, `giftBirthday`, `giftSchool`, `catBaby`), label under each photo, settling in 60ms steps |
| 2   | Pick the occasion         | `PageSection`, four link cards                                                                                                                 | 1 / 2 / 4 / 4          | `linkCard` + iconDisc + name + 1 line + arrow; each goes to the right place (gift baskets anchor, or the live department: snacks, baby care; falls back to /shop if the department is gone)                                                                                                 |
| 3   | Baskets for the occasion  | `PageSection`, the home basket look (rail on phones, 3-up from lg)                                                                             | rail / rail / 3 / 3    | photo + crimson price tag, name, items and J$, saving, soft add button. Only if such baskets exist                                                                                                                                                                                          |
| 4   | Your words, at their door | One white card split 6/6                                                                                                                       | 1 / 1 / 6+6            | Left: h2, line, 3 numbered steps (a real sequence). Right: grey well with a drawn gift note ("Example"), no photo                                                                                                                                                                           |
| 5   | Next step                 | white card row                                                                                                                                 | 1 / 1 / text + buttons | "Something they love that isn't in the shop?" `btn.primary` Ask us to find an item (`/request` when the feature is on, else `/contact`), `btn.outline` Browse the shop; Christmas line "Order a few days ahead in Christmas week"                                                           |

Photo exception: the four occasion tiles are the page's subject, so /gifts shows 4 stock photos,
all in the opening; no other section has a photo.

## 6. `/monthly`

Job: the regular sender wants the next order to be quick, and the honest price of repeating.
Cut: PhotoHero, the oxblood benefits band, the cupboard photo feature, TrustStrip, CtaBand.

| #   | Section             | Pattern                                                           | Columns             | Blocks                                                                                                                                                                                                                                          |
| --- | ------------------- | ----------------------------------------------------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Opening             | `HeroFrame tone="crimson"`, centred statement, `lg:min-h-[22rem]` | centred             | h1 (feature on: "Set up their basket once"; off: "Sending every month?"), line, `btn.onDark lg` Choose a basket, `btn.outlineOnDark lg` Create a free account                                                                                   |
| 2   | How it works        | `PageSection`, three numbered cards (a sequence)                  | 1 / 3 / 3 / 3       | Feature off: send the first order → save their address → "Send this again" in one tap from your account. On: pick a basket → pick the day → we shop and deliver each month (change, skip or stop any time)                                      |
| 3   | Start with a basket | `PageSection`, the home basket look                               | rail / rail / 3 / 3 | featured baskets we can buy today (`pickFeaturedBaskets`)                                                                                                                                                                                       |
| 4   | What it costs       | One white card split 7/5                                          | 1 / 1 / 7+5         | Ledger rows, all live: your basket at shop prices in USD; GCT {taxPercent}% on items, none on delivery; delivery per parish (`formatFee`); repeating: no fee. Right: the two actions. "No subscription, no sign-up fee" is true (there is none) |

## 7. Self-review (frontend-design pass 2)

- Generic default risk: every page opening with the same split → fixed: six different openings.
  Numbered markers only where there is a sequence (timeline, nobody-home steps, gift note steps,
  monthly steps); the rule cards and occasion cards are not numbered.
- Fewer words: every section is a title, one line and cards with ≤ 2 lines.
- One bold thing per page: hiw the oxblood opening with the door photo; delivery the searchable
  fee list; faq the topic chips; about the photo band; gifts the occasion tiles; monthly the
  honest price ledger.
- PAGE-RULES §10: AtAGlance only on /about; OrderJourney only on /how-it-works (and /track);
  no TrustStrip, StoresWeShop or crimson closing anywhere in this group.

## 8. Requests for the manager (shared files)

1. `src/components/sections/order-journey.tsx`: the last stage uses `bg-leaf` and the proof pill
   `bg-leaf-soft text-leaf-deep`; PAGE-RULES §4 bans both on content pages. Suggest `bg-crimson
text-on-dark` for the last disc and `bg-surface-muted text-ink` for the pill.
2. `src/components/sections/explore-more.tsx`: `py-10 md:py-12` breaks the 48/64 rhythm; suggest
   `pt-12 md:pt-16 pb-12 md:pb-16` (it is always last before the footer), and `linkCard` from the
   kit instead of `soft-lift`.

## 9. Acceptance checklist (per page)

- [ ] `HeroFrame` opening, pattern different from its neighbours and from the home hero.
- [ ] `PageSection` spacing 48/64 everywhere; no stacked paddings.
- [ ] One crimson moment, at most one oxblood band.
- [ ] Kit buttons, cards, chips, fields; no hand-rolled button.
- [ ] No banned shared section; no leaf, mango, gradient, eyebrow, weight above 600.
- [ ] Live data only (fees, cut-off, rate, GCT, company details); formats via `format.ts`.
- [ ] Forms/links/JSON-LD/metadata still work; demo mode renders.
- [ ] Screenshots at 375 / 768 / 1024 / 1440 reviewed: no overflow, no orphans, photos load.
- [ ] `/how-it-works` ≤ 5,500px tall at 1440; the other guides ≤ 5,500px.
- [ ] `tsc`, `eslint`, `vitest` green.
