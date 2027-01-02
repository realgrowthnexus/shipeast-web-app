# Pages v4, group D: basket, checkout, order results, sign-in and account

Owner's approval of home v4 (January 2, 2027): every page follows `docs/PAGE-RULES.md`. These
are **utility pages** (§3 "Utility"): no crimson hero and no oxblood band. A plain title row,
then the task at once. The look comes from the home page's kit: grey page, white hairline cards
with 20px corners, pack shots on grey wells, 14px semibold buttons whose fill slides in, 48px
fields with a crimson focus ring, icon discs, and one entrance on load.

**Logic is frozen.** Pricing, GCT, one store per basket, the parish and community picker, the
promo code, PayPal and bank transfer, server validation and totals keep their code paths. Only
markup and classes change. Every form keeps its action, names, hidden inputs and keys.

## 0. What is wrong today (before shots, code)

| #   | Problem                                                                                 | Where                    |
| --- | --------------------------------------------------------------------------------------- | ------------------------ |
| 1   | Old `PageIntro` title band with a hairline, 56px h1, 8px-corner cards, no entrance      | basket, checkout         |
| 2   | Buttons are the old 52px `lg` at 18px text: louder than the home's 44/48px 14px buttons | every page               |
| 3   | Crimson blocks used as panels (auth benefits, "what happens next", current order, gift) | auth, confirmed, account |
| 4   | Pink `surface-selected` as a field (account offer), dashed empty boxes                  | confirmed, account       |
| 5   | Pack shots sit on white in the basket; no grey wells; item price not in `text-price`    | basket                   |
| 6   | No sense of where you are between basket, details, payment and done                     | checkout flow            |
| 7   | Account menu uses a solid crimson pill for the current page                             | account                  |

## 1. Structure blueprint (whole flow)

```
1440                                              375
┌ header (shell) ───────────────────────────────┐ ┌ header ───────┐
│ title row: h1 + one line        | link/action  │ │ h1, line      │
│ [checkout flow only] steps: ✓Basket─●Details─○Pay─○Done │ steps (4 dots)│
│ ┌ task (white cards) 1fr ─────┐ ┌ summary 24rem┐│ │ task cards    │
│ │                              │ │ sticky @lg  ││ │ summary       │
│ └──────────────────────────────┘ └─────────────┘│ │ sticky bar*   │
│ PageEnd (48/64)                                 │ └───────────────┘
└ footer (shell) ─────────────────────────────────┘  * basket only
```

Shared frame for every page here: column `mx-auto max-w-wide gutter`, title row `pt-6 md:pt-8`
(a little more than `HeroFrame`'s 16/24 because there is no frame), 24px (`mt-6`) from the title
row to the task, `PageEnd` before the footer. Grid gaps 12/16px, 24px between the task and the
summary. One h1 per page.

New local pieces (my folders only):

- `src/components/account/flow.tsx`:
  - `FlowTitle`: the utility title row. Optional back link (`actionLink` with a left arrow),
    h1 `font-display text-h1 font-semibold text-balance max-w-[18ch]`, one line `text-small
text-ink-muted` (or `text-body` when it carries the order reference), an action slot on the
    right. `animate-rise`.
  - `CheckoutSteps`: an `<ol>` of the four real stages (Basket, Details, Payment, Done). Done
    stages: a 24px crimson disc with a check; current: a crimson ring disc with its number and
    `aria-current="step"`; later: grey disc. 1px line between (crimson when passed). Labels
    `text-xs sm:text-small font-semibold`. It is a real sequence, so numbers are honest.
  - `Note`: an `iconDisc` plus one or two lines of `text-small` (quiet notes: store rule,
    cut-off, payment safety).
- `src/components/account/kit-button.tsx`: `KitButton` / `KitLink`, thin wrappers over
  `kit.ts` `btn` (primary, outline, soft, plus `lg` and `block`) with the loading spinner the
  forms need, and `quiet` (text button for Cancel) and `danger` (delete) variants built on the
  same base.
- `OrderSummary` (`src/components/order/order-summary.tsx`) is only used by this group's pages,
  so it is restyled in place: `card p-5 sm:p-7`, lines `text-small`, the total in
  `text-price font-semibold` with J$ in `text-xs text-ink-muted`. Same props.

## 2. Page by page

### 2.1 `/basket` (items)

Job: see what the family gets, fix quantities, choose where it goes, see the true total with
GCT and delivery, and go to checkout. Cut: the title band, the white pack-shot tiles.

- **Title row:** h1 "Your basket"; line "3 items, bought at Gibbo Trading, Windward Road"
  (store from `priced.stores`); right: `actionLink` "Keep shopping" (phones: same, short).
- **Body:** split, items `1fr`, summary `24rem` at lg (stacked below lg). 375/768: one column;
  1024/1440: two columns, summary `lg:sticky lg:top-28`.
  - Alerts first (reordered, two stores, unavailable): kit `Alert`, unchanged copy.
  - **Item card** (`card`, overflow hidden): header row "Items" `text-body font-semibold` +
    count chip; `divide-y` rows. Row: grey `packWell` 80px (96px from sm) with the product
    image blended (`mix-blend-multiply`, `p-2`), name link (`text-small sm:text-body
font-semibold`, crimson on hover), size and "USD$x each" in `text-xs text-ink-muted`; price
    `text-price font-semibold` with J$ `text-xs`; quantity stepper (44px cells, 12px corners,
    `border-line-strong`, grey hover, crimson icons) and a quiet "Remove" (grey, turns danger on
    hover). Baskets (no picture) get a grey well with the `ShoppingBasket` icon instead of the
    crimson "Basket" block.
  - **Notes under the card** (two `Note`s in a 2-column grid from sm): "One store per order"
    (Store icon: "Each order is bought at one store, so a basket holds one store's items.") and
    the cut-off (Clock icon: "Same-day delivery when you order by 3:00 PM, Jamaica time.
    Delivery times are estimates.") using the zone's or the earliest cut-off.
  - **Summary card** (`card p-5 sm:p-7`): h2 "Order summary" `text-h3 font-semibold`;
    "Delivering to" parish select and community select (unchanged forms, keys, noscript Set);
    promo code (kit `field`, `btn.soft` Apply); totals `dl` in `text-small`: Items, Promo, GCT
    (15%) on items, Delivery (no GCT), then Total `text-body font-semibold` / `text-price`; the
    minimum-order note as a `Note`; `KitLink` primary lg block "Go to checkout" with the arrow,
    or the disabled blocker label. Under it a `Note` with Lock: "You pay on the next steps with
    PayPal, a card or a bank transfer."
  - Phones: the fixed bottom bar stays (total `text-price`, kit primary button).
- **Motion:** title `animate-rise`; item card and summary `animate-rise` at 60/120ms. Rows do
  not animate on each quantity change. Pack shots zoom 110% on row hover.

### 2.2 `/basket` (empty)

- Title row: h1 "Your basket", line "Nothing in it yet."
- **Empty card** (`card p-card-lg`, centred, `max-w-2xl mx-auto`? no: full column, centred
  content): 56px `iconDisc`-style grey disc with a crimson basket, h2 "Your basket is empty"
  (`text-h3 font-semibold`), one line, `KitLink` primary "Start shopping" + outline
  "Ready-made baskets".
- **PageSection "Shop by department"** with "All departments" `actionLink`: six tiles exactly
  like the home's department tiles (real pack shot on a grey well, name, 3px crimson bottom
  edge, `card-rise`), 3 columns on phones, 6 at lg. Data: `getCategories()` +
  `pickHomeDepartments(categories, homeDepartments)` first six, shots from `departmentShots`.
  `Stagger`/`StaggerItem`.

### 2.3 `/checkout`

Job: tell us who receives it, when, the sender's email, and how to pay. Cut: the plain h1
without context.

- **Title row:** back link "Basket"; h1 "Checkout"; line "Delivering to {community},
  {parish}."; below it `CheckoutSteps` at step 2 (Details).
- **Body:** split `1fr / 24rem` (lg). Four step cards (`card p-5 sm:p-7`, `gap-3 sm:gap-4`
  between): heading row = 32px grey disc with the step number in crimson + `text-h3
font-semibold`. Fields unchanged (`Field`, `Input`, `ChoiceGroup`). Fixed parish and
  community shown on a grey well field with "Change". Place-order button `KitButton` primary
  lg block ("Place order, USD$x"), the line under it `text-xs`.
- **Summary (sticky):** `OrderSummary` + `Note` (Lock) "Payments are handled by PayPal or your
  bank. We never see or store your card details."
- Motion: title rise, form and summary rise at 60/120ms.

### 2.4 `/checkout/pay/[ref]`

- Title row: line "Order SE-10428 is saved" (`text-small font-semibold text-crimson`) above
  h1 "Pay USD$31.50"; line "About J$4,950. We start shopping as soon as payment is confirmed.";
  `CheckoutSteps` at step 3.
- Body split `1fr / 24rem`: **Pay card** (`card p-5 sm:p-7`): `iconDisc` (Wallet or Card) +
  h2; PayPal buttons or the demo simulate buttons (kit primary and outline); `Note` Lock.
  **Other ways** row under it: "Prefer another way?" + `btn.outline` buttons (same form).
  Right: `OrderSummary`, sticky.

### 2.5 `/checkout/bank-transfer/[ref]`

- Title row: "Order SE-10433 is saved", h1 "Now send the bank transfer" (or "Your transfer has
  arrived"), one line; `CheckoutSteps` at step 3 (or 4 when paid).
- Split `1fr / 24rem`: **Transfer details** card: `iconDisc` Landmark + h2; `dl` rows
  (label `text-small text-ink-muted`, value `text-body font-semibold tabular-nums`, copy
  button), the J$ and fees line. Right column: **Pay-by card** (`card`, `Note` with Clock:
  "Please pay by {date}, Jamaica time. After that the order is cancelled and nothing is owed."),
  `KitLink` outline block "Track this order", then `OrderSummary`.

### 2.6 `/order/[ref]/confirmed`

Job: reassure, give the reference, say what happens next, hand over the tracking link.

- **Centred success card** (`card`, `max-w-3xl mx-auto`, `p-6 sm:p-10`, text centred):
  `CheckoutSteps` all done above the card; success disc 56px (`bg-ok-tint text-ok`,
  `animate-settle`); h1 "Thank you, your order is in" (or processing); line with the order
  reference as a chip + copy button.
  - **What happens next**: `<ol>` of three, left-aligned inside the card, 1 column on phones,
    3 from sm: a 32px grey disc with the crimson number, `text-small font-semibold` title, one
    `text-small` line. (It is a sequence.)
  - **Tracking link**: the URL in a grey well field with Copy; `KitLink` primary "Track this
    order" + outline "Send on WhatsApp".
- Under it, same width: **Account offer** for guests: `card` with an `iconDisc`
  (UserRoundPlus), title, one line, primary "Create account" + `actionLink` "Sign in".
- Then `OrderSummary` (same width).
- Motion: card rises; the disc settles; steps fade.

### 2.7 `/order/[ref]/payment-failed`

- Centred card `max-w-xl mx-auto`: danger disc, h1 "Your payment didn't go through", one line
  with the reason and the reference; `KitLink` primary lg block "Try again, USD$x"; other
  methods as `btn.outline` block buttons (same form); help line with "Message us".

### 2.8 Sign-in pages: `/signin`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email`

Job: get in fast. Cut: the crimson benefits panel.

- **Split card** (auth layout): one `rounded-2xl border border-line bg-surface` card in the
  column, `lg:grid-cols-[1fr_1fr]`, `lg:min-h-[34rem]`.
  - Left: the form column, `p-6 sm:p-10 lg:p-12`, content `max-w-md`. Heading: h1
    `font-display text-h1 font-semibold`, one line `text-body text-ink-muted`; no eyebrow.
    Fields kit (48px), full-width primary lg submit, links crimson.
  - Right (lg only): `StockPhoto` `homeBags` (paper bags of bread, tomatoes and bananas on a
    kitchen counter; freed when home v4 cut its closing block) filling the half, `photo-loading`
    pulse, and a floating white card (`shadow-float`, 20px corners) at the bottom-left with the
    three benefits (Repeat, MapPin, Receipt icon discs + `text-small`).
  - Phones/tablets: no photo; the three benefits follow the form as a quiet list (border-top).
- `/verify-email`: same frame, grey disc with MailCheck above the h1, the three tips as a
  list, the resend form.
- Motion: card `animate-rise`; the benefits card `animate-settle` at 120ms.

### 2.9 `/account` and everything under it

- **Layout:** title rows live in the pages. Grid `lg:grid-cols-[15rem_1fr] gap-6 lg:gap-8`,
  `pt-6 md:pt-8`, `PageEnd`.
  - Menu at lg: a white `card p-2`, sticky `top-28`: five links (icon + `text-small
font-semibold`, 44px), current = `bg-surface-selected text-crimson` (the chosen item),
    hover grey; sign out at the bottom under a hairline. Phones: the same links as a scrolling
    row of chips (`chip` look, current crimson border + selected fill), sign out at the end of
    the content.
- **Overview:** `FlowTitle` h1 "Hi, {first name}", line "Customer ID SE-CUS-XXXXXX". Sections
  as `SectionHead`-styled h2 (`font-display text-title font-semibold`, 24px gap):
  - On the way: white `card p-5 sm:p-7` with live dot + status pill, order number
    `text-h3 font-semibold`, "For {name}, {community}, {parish}", status text, primary "Track
    live" + `actionLink` "Order details"; "n more on the way" link. Empty: card with
    `iconDisc` + line + primary "Start a basket".
  - Send again: card with `divide-y` rows, `btn.soft` "Send again".
  - Family addresses: 1/2/3-column grid of `AddressCard` (restyled `card`), empty: card with
    `iconDisc` + primary-outline "Add an address".
- **Orders:** `FlowTitle` + `Tabs` (shared) + `OrderCard` restyled as a link card
  (`card-rise`, 20px corners, chevron nudges).
- **Order detail:** back link; h1 "Order SE-10428" + status pill; meta with icon discs; actions
  (`ReorderButton` primary, outline "Track live", soft "Receipt"); grid `xl:[18rem_1fr]`:
  progress in a card, proof photos, items card, gift message as a white card with a Gift
  `iconDisc`, `OrderSummary`.
- **Receipt:** unchanged paper layout, 24px corners, kit buttons; print rules kept.
- **Addresses:** `FlowTitle` with primary "Add an address"; 2-column grid of `AddressCard`
  with soft "Edit" and quiet "Make default". Edit page: back link, `FlowTitle`, the form in a
  `card p-5 sm:p-7`, the delete row under it.
- **Payment:** three `card`s with `iconDisc` + `text-body font-semibold` + `text-small`, and
  the lock `Note`.
- **Profile:** four panels as white cards (`card p-5 sm:p-7`, `lg:grid-cols-[14rem_1fr]`).
- **`/account-deleted`:** centred success card like 2.6, primary "Back to the shop".

## 3. Detail that applies to every page

- Type: h1 `font-display text-h1 font-semibold`; h2 in cards `text-h3 font-semibold` (or
  `font-display text-title` for section titles on the overview and empty basket); body
  `text-small`/`text-body`; prices `text-price font-semibold`; chips `text-xs font-semibold`.
  Nothing above 600.
- Colour: page grey, white cards, crimson only on actions, links, step discs, icons and the
  department edge. Green only for success and savings. No crimson or pink panels.
- States: buttons from the kit (slide fill 200ms, 1px press, signal focus ring); link cards
  lift 4px (`card-rise`); pack shots zoom 110% over 500ms; fields crimson border + 4px soft
  ring on focus. `motion-reduce:` on every transform (kit classes carry it; `animate-*` are
  stilled by the global reduced-motion rule).
- Photos: one stock photo in the group (`homeBags`, auth only, at lg). Pack shots from the
  catalogue and `src/lib/home-picks.ts`.
- Accessibility: one h1, headings in order (step cards h2), `aria-current="step"` on the
  stepper, `aria-current="page"` in the account menu, 44px targets, labels above fields,
  errors under fields, icons `aria-hidden`, works at 375px.

## 4. Self-review against generic defaults and PAGE-RULES

- No hero frames on utility pages (§3 Utility). Neighbouring guide pages open with frames, so
  the flow reads as "the shop's till", not another marketing page.
- The one memorable element is the calm four-stage stepper that carries across checkout, pay,
  bank transfer and confirmation; everything else stays quiet.
- Removed generic tells: eyebrows above every title, crimson benefit panels, dashed empty boxes,
  middle-dot meta strings (replaced with commas where copy changes), pink fields.
- Numbered markers only where it is a sequence (checkout steps, what happens next).
- No shared section from §10 is used. No invented numbers: every count and price is live.

## 5. Acceptance checklist

- [ ] Each page opens with the utility title row; no `PageIntro`, no `HeroFrame`.
- [ ] Spacing 48/64 between sections, 24px title → task, 12/16px grid gaps, `PageEnd`.
- [ ] No crimson or oxblood panels; crimson only on actions, steps, icons, edges.
- [ ] Buttons from `kit.ts` (via `KitButton`/`KitLink`), 44px, 48px for the page's main action.
- [ ] Basket: pack shots on grey wells, prices `text-price`, GCT and delivery lines, picker,
      promo, blockers, phone bar all work; one store rule and cut-off notes show.
- [ ] Empty basket shows six department tiles with real pack shots.
- [ ] Checkout, pay, bank transfer and confirmed show the stepper at the right stage.
- [ ] Auth split card with the photo at lg; form first on phones.
- [ ] Account menu card at lg, chip row on phones; every account page in white cards.
- [ ] No logic changed: forms, actions, names, keys, Suspense, metadata identical.
- [ ] `tsc`, `eslint`, `vitest` green; screenshots at 375/768/1024/1440 reviewed.
