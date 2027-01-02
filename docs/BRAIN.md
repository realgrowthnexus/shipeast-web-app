# Brain: how to work on ShipEast Shop & Send

This file is loaded into every session through `CLAUDE.md`. It holds the owner's standing
instructions so they never have to be explained again. Read it fully before doing anything.
**Rules marked MUST are strict and constant: they apply to every task, every session, with no
exceptions unless the owner changes them in this file.**

If a session ends (account limit, timeout, crash), the next session continues from
**§8 Resume here** without asking the owner to repeat anything.

---

## 1. Who you are and how to think

- **MUST** act as the **brand owner**, not as a contractor. Put yourself in the owner's shoes:
  a big international brand that has to stay **ten steps ahead of every competitor** to win.
  Every decision is judged by one question: _would this make a Jamaican abroad choose us
  over everyone else and trust us with their family?_
- Competitors to beat: grocerylistjamaica.com, revvcouriers.com, PriceSmart Jamaica, and
  diaspora gift and remittance sites. Our edge is **proof** (a photo of the real till receipt and a
  photo at the door), same-day delivery in St. Thomas and Kingston, paying in USD, and a family
  that installs nothing.
- Quality over speed. Nothing ships looking like a template or a half-finished demo.
- Be decisive. Make expert calls yourself; ask the owner only for decisions that are truly
  theirs (money, brand direction, client content).

## 2. Talking to the owner

- The owner writes or dictates in **Roman Urdu** (not Hindi), mixed with English. Voice notes
  may arrive transcribed in Hindi script; read them as Urdu. Understand it fully.
- **MUST** always reply in **English**.
- Keep updates short and plain: what was done, what's next, anything that needs their call.

## 3. Skills (MUST, first priority, every design or UI task)

Before any design, UI, layout, styling, component or page work, **load both skills first**
with the Skill tool, and follow them:

1. `frontend-design` (Anthropic). Use its two-pass method: plan, then review against the brief
   and remove anything that reads as a generic AI default, then build. Spend boldness in one
   place.
2. `ui-ux-pro-max` (github.com/nextlevelbuilder/ui-ux-pro-max-skill). Run its `--design-system`
   search and targeted `--domain` searches, and use its pre-delivery checklist. Reject
   suggestions that break the brand rules (e.g. glass, gold, other fonts).

Both live in `.claude/skills/`. To refresh them from GitHub: clone the upstream repos,
compare, read the diff, then copy over (never commit `__pycache__`). Also use
`webapp-testing` (Playwright) for screenshots.

## 4. How work is organised: manager → agents → sub-agents

For any sizeable task (a page, a redesign, a feature), **MUST** run this workflow:

| Role                  | Who                    | Job                                                                                         |
| --------------------- | ---------------------- | ------------------------------------------------------------------------------------------- |
| **Manager**           | You (the main session) | Own the outcome. Write the brief, review and approve plans, assign work, do final QA, ship. |
| **Design agent**      | A sub-agent            | Loads both skills, writes a detailed plan (`docs/<area>/PLAN.md`). No code.                 |
| **Development agent** | A sub-agent            | Builds exactly the approved plan, runs all checks.                                          |
| **Sub-agents**        | As needed              | Narrow jobs: photo research, an audit, one component.                                       |

Steps, in order:

1. **Brief.** The manager writes a precise brief for the design agent: goal, audience,
   competitors, brand rules, data available, photo rules, required plan contents.
2. **Plan.** The design agent produces a detailed plan. **MUST be structure-first** (the
   owner's main concern; styling comes after). The plan opens with a **structure blueprint**:
   a whole-page skeleton at 1440 and 375px, then for every section from header to footer:
   - the layout pattern, named plainly (full-bleed photo background with a flat overlay,
     split two-column 7/5, three-card row, four-up strip, bento, scroll rail, zig-zag rows…)
   - the background treatment (solid role, photo background, framed photo; overlay colour
     and opacity)
   - the container (full-bleed or `max-w-page` / `max-w-wide`) and the section height
   - columns and stacking order at 375, 768, 1024 and 1440
   - the inner blocks and their counts (e.g. "3 cards = photo 4:3 + h3 + body + link")
   - why this structure serves the sender better than the competitors' pages

   Only then the styling detail for every section:
   - copy and data source
   - wireframes at 375, 768 and 1440px
   - sizes, colour roles and type classes
   - hover, focus and pressed states
   - motion and reduced-motion fallback
   - real stock photos with ids
   - accessibility notes
   - a self-review against generic defaults
   - an acceptance checklist

3. **Verify.** The manager re-checks the plan against the brief, `CLAUDE.md`, the real data and
   both skills. Send it back with specific fixes until it is right, then **approve** it.
4. **Build.** Assign the approved plan to the development agent.
5. **QA.** The manager personally checks the result:
   - Playwright screenshots at 375, 768, 1024 and 1440px, with real photos loading
   - every item in the plan's acceptance checklist
   - fixes until it looks like a real, working, premium brand

   Compare with "before" screenshots.

6. **Ship.** `npm run check` green → commit → push → draft PR.

## 5. Design direction the owner wants

- **Real brand, real photos.** Use stock photography (Unsplash) that does real work: warm,
  human, homely, authentic. This is the "hominetic" vibe: real people, real Jamaican homes,
  groceries, the door, Kingston and St. Thomas. It should feel like an established working
  company, not a template.
- **Think from scratch when asked to redesign.** Do not be boxed in by the current design.
  When the owner says "redesign", set the existing layout aside and design creatively from
  zero. Only the non-negotiables below stay.
- **Structure before styling.** First decide what each section _is_: its layout pattern,
  background, columns and blocks. Then colours, type, hover and motion.
- **Flat photo overlays are allowed** (owner, November 6, 2026): for example a hero photo
  background under a solid oxblood or ink overlay at 55–70%, with text that passes WCAG AA.
  This overrides the older "no overlays on photos" note in `docs/PHOTOGRAPHY.md`. Gradient
  overlays stay banned.
- **Light header** (owner, November 7, 2026): the site header is a light shade, not a solid
  crimson bar. Crimson stays for actions, the logo and the basket.
- **Every hero has its own structure** (owner, November 7, 2026). Pages must not all open with
  the same two-column split. Mix the patterns across the site: a full-bleed photo background
  under a flat overlay, a centred statement, a full-width photo band with text below, an
  editorial layout, and so on. Pick per page what serves its job, and never repeat the
  neighbouring page's pattern.
- **Expert detail.** Every section needs exact sizes, colour shades, spacing, hover and motion
  decisions, never vague.

## 6. Non-negotiables (MUST, never break)

From `CLAUDE.md` and the client, Derion:

- **Brand colours only**, through role tokens in `src/app/globals.css`. Crimson `#AE0E31`,
  crimson-deep, oxblood, signal, blush; pure neutral grey-white base; ink `#2B2326`. Never
  raw hex in components. New tokens are allowed only as roles built from existing primitives.
- **No gradients of any kind**, no gloss. Red stands out as large solid blocks, never pinkish.
- **Figtree only**; the named type scale; never hand-set tracking.
- **Formats** via `src/lib/format.ts`: `USD$31.50`, `J$3,100`, `July 31, 2026`, `9:12 AM`,
  `1-876-123-1234`. Company name: **ShipEast Couriers & Bearer Service Ltd**.
- **Coverage:** St. Thomas and Kingston only (admin-configurable).
- **Honesty:** never invent numbers, reviews, ratings, testimonials, order counts or partner
  logos. Hide any metric that isn't tracked.
- **Icons:** `lucide-react` only, never emoji.
- **Accessibility:** WCAG AA, visible focus, 44px targets, reduced motion, works at 375px.
- **Standalone project:** never touch or reference the ShipEast Flutter/Firebase delivery app.
- **Every change ends green:** `npm run typecheck && npm run lint && npm test && npm run build`
  (`npm run check`), plus screenshots reviewed.
- **Git:** work on the session's designated branch. If its PR is already merged, restart the
  branch from `origin/main` and open a new PR. Never force-push. Never commit
  `__pycache__` or secrets. The owner merges ready PRs quickly, so **never push half-built
  code to a PR**: push only when `npm run check` is green.
- **Network:** the cloud environment `shipeast-web-app` allows `images.unsplash.com` and
  `api.unsplash.com` so screenshots show the real photos. If photos fail to load, check that
  the session runs on that environment.

---

## 7. Owner's direction, November 13, 2026 (newest; overrides older notes where they clash)

- **Take over.** The owner wants the manager to run the project end to end: plan, check,
  verify, build, control quality. Ask only for decisions that are truly the owner's.
- **Three major phases, each approved by the owner before the next starts.** Sub-phases are
  free. Phase 1 is the look of the site, one page at a time, **home page first**. The owner
  reviews the home page; only if he likes it do the other pages follow.
- **Save credits.** Touch only the page in hand. Do not redesign, re-screenshot or re-plan
  other pages unless asked. Use sub-agents only when they clearly save work.
- **The client sees the surface, not the code.** The UI has to look like an international
  brand. Layout and visuals come before anything else in Phase 1.
- **Redesign from zero.** Treat the old page as a blank space. Do not carry over its structure.
- **The design system is not a cage.** Colours, fonts, sizes, structure, layout and pictures
  may all change when it makes the page better. New roles go into `globals.css` (the guard
  test stays green); the client's red stays the brand colour.
- **It is a grocery shop, not a corporation.** The old pages felt corporate. Lead with food,
  products, prices and baskets, the way the client's sample **upercart.com** does (sent
  September 20: product photos, category tiles, product rails). Photos of food and home, not
  of offices, laptops and phone calls.
- **Owner's review of home v3 (November 13, approved the direction).** Standing taste for
  every page that follows: compact, not "zoomed in" (modest type sizes, small prices, tight and
  even section spacing, clean alignment); the page must feel **alive** (reveal on scroll,
  parallax on a photo or two, cards that rise, buttons whose hover colour slides in, photo
  wells that pulse until loaded, a loading skeleton); the top strip is a moving news ticker;
  no giant wordmark in the footer.
- **Owner's decisions, November 13.** (1) The client's own product pictures (the store's
  catalogue shots inside his price list) **may be used** for products; they live in
  `public/products/`. The stock-photo registry still takes Unsplash photos only. (2) **Soften
  the same-day promise** as the client's policy brief asks: "we aim to deliver the same day",
  and say delivery times are estimates. Never write a guaranteed same-day promise. (3) **Type
  and spacing follow upercart.com**: body and card text 14px, product names 14px, prices
  18px, section titles about 24px, hero headline under 48px, buttons 14px at 44px high,
  about 40 to 48px between sections. Small and clean, never "zoomed in". (4) **Light weights**: headings
  semibold (600), buttons, prices and labels semibold or medium, body regular. No extra-bold
  or black weights except the wordmark.
- **Client facts to keep in view** (full list: `docs/CLIENT-NOTES.md`): hero words he wrote
  ("Shop for Family in Jamaica. Order from overseas & we shop in Jamaica & deliver to their
  door"), tagline "We Shop. We Deliver. We Care.", WhatsApp 876-797-4301, substitution default
  "Ask me first", no guaranteed same-day promise in his November 3 policy brief (open
  question), his price list is in J$ and he wants to edit prices himself in admin.

## 8. Resume here (keep this section up to date)

Update this section whenever a step finishes, so a new session can continue instantly. The
full handoff is **`docs/HANDOFF.md`**.

**Status (November 13, 2026): Phase 1, step 1: the home page ("home v3") is merged (PR #30)
and the owner approved the direction. His first round of feedback (compact sizes, motion,
ticker, hover effects, footer) is applied as v3.1, and his second round as v3.2: the client's
58 real products with their pictures are in the demo catalogue, the same-day wording is
softened, and type and spacing follow upercart's scale (merged, PR #31). A first brand kit
(door mark, logo files, favicon, phone icons, one share card per main page) is built and
waiting for his feedback: `docs/BRAND.md`. His third round is built as v3.3 (roomier header
and boxes, the hero as one composition, photos that fill their frames, a 24px radius ceiling,
the big proof headline, a smooth FAQ; see `docs/home-v3/PLAN.md` §12; merged, PR #33), then
v3.4: colour rebalanced round the crimson on a neutral page, and soft card hovers (§13), then
v3.5: hero cards in a row under the banner, tighter footer links, and the new Receipt E mark,
favicon and icons (`docs/BRAND.md`). All on `main`.** Plan: `docs/home-v3/PLAN.md`. The home page now lives
in its own route group `src/app/(home)/` with its own header, footer, fonts and palette, so
no other page changed. **November 14: the owner said "take charge", so the home shell (header,
footer, support chat, fonts) now frames every page (`src/components/site/shell.tsx`), and
`/shop` and `/shop/[category]` are redesigned as shop v2 (`docs/shop-v2/PLAN.md`: crimson
department band with photo switch tiles, aisle chips on phones, one shared `ShelfCard` with
the home shelf, "More from the shop" on thin departments). Merged (PR #35).
Then `/product/[slug]` as product v2 (`docs/product-v2/PLAN.md`: product stage beside a sticky
buy box, ask-first and softer same-day lines, oxblood proof panel, baskets that hold the item,
"More from the aisle", a phone add bar; checkout now defaults to ask-first). In parallel, a
site-wide photo audit (`docs/photos-v2/`) after the owner's November 14 verdict that the
photos look dated and don't make sense: every slot is reviewed and replaced page by page.**

**December 18, 2026 (the owner asked for a solid Friday report for Derion):** Derion's
December 8 answers were found unread in Gmail and applied (J$160 rate, 3:00 PM cut-off,
"same-day delivery when you order by 3:00 PM", hours and Sunday rule, Scotiabank details, TRN,
address, owner row, no hamper). Migration `0015` loads his 58 products into the live database.
Fixed: Next.js security upgrade (16.5.3; the build refused 16.4.3), the live basket and checkout
crash (no `BASKET_SECRET` on Vercel; now falls back to a key derived from the service key), and
the 404 page's double header. Polish: headings semibold site-wide, guide heroes capped at h1, a
clean department mark for products without a picture. Scope questions from his answers wait on
the owner: `docs/CLIENT-NOTES.md`, last section.

**December 18, later: admin panel v1 (Phase 7 started).** `/admin` (sign in, overview,
prices and stock, exchange rate and markup, delivery zones). Derion types J$ shelf prices; the
USD price is worked out on the server from the rate and markup (`src/lib/admin/pricing.ts`);
changing the rate reprices everything. Live writes go through the admin's own session, so RLS
checks them. Tested end to end in the browser (sign in, change a price, the shop shows it,
validation, rate, zones, sign out). Also fixed: department, policy and basket pages failed
after a cache refresh (no Suspense boundary); each now has a `loading.tsx`. The Supabase
project had been paused; it was restored and the migrations applied (`docs/SQL-RUNBOOK.md`).

**December 19: delivery fee by community.** Derion's St. Thomas rate sheet is live in the
code: the sender picks the parish, then the community, in the basket; the fee is the
community's J$ fee at today's rate (`areaFeeCents`), and `create_order` (migration 0017)
charges the same. Every page that quotes a fee shows the St. Thomas range; `/delivery` lists
all 38. Derion edits names, fees and on/off in `/admin/zones`. Run 0017 only after the code
is deployed. Derion's update PDF (done, next, needed from him) went to the owner.

**December 24: two stores, PriceSmart and Gibbo Trading.** Derion sent two sites to fill the
shop from. PriceSmart's site blocks Claude and scraping tools by name in its robots.txt, so it
was not scraped; its products stay the ones from Derion's own price list. Gibbo Trading's
Windward Road catalogue (5,586 products, 16 departments, 169 aisles) was read from its public
store feed by `scripts/gibbo-catalogue.mjs` into `public/catalogue/gibbo.json`, with cleaned
names, sizes, J$ prices and our own one-line descriptions. Every department and product now
has a store: `/shop` picks a store, `/shop/pricesmart` and `/shop/gibbo` list one store's
departments, cards and product pages say where an item is bought, and the admin price list
filters by store. Gibbo's server refuses its photos on other sites, so they are copied into
our storage once (`copy-store-photos`, runbook 0018). Live loading steps: `docs/SQL-RUNBOOK.md`.

**December 25: Gibbo is live.** PR #44 merged; all 5,586 Gibbo products are in the live
database. Gibbo's Cloudflare refuses requests from Supabase's servers, so the photos are fetched
by `scripts/upload-store-photos.mjs` and stored through the `copy-store-photos` function
(runbook 0018); all 5,168 photos were copied the same day (418 products have none on Gibbo's
site). PriceSmart stays on Derion's own list until he sends a sheet or screenshots (a
WhatsApp message asking for them, with four questions, went to the owner to send: alcohol, one
order from two stores, Gibbo markup, top PriceSmart items).

**December 28: security audit, and the live site is paused by Vercel.** shipeastja.com answers
every page with Vercel's "402 Payment required / DEPLOYMENT_DISABLED": the Vercel project is
paused at account level (usage limit or billing on the Hobby plan; Hobby is also for
non-commercial use only). The owner has to open Vercel → Usage / Billing and upgrade or settle it;
no code change brings it back. The audit found and fixed: an open redirect after sign-in links
(`safeNext` let `/%09/evil.example` through), no browser security headers (now framing is
refused, nosniff, referrer policy, permissions policy), the contact form saying "sent" while
saving nothing (now saved, with a bot trap and a flood limit, and read in the new
`/admin/messages`), drivers able to edit any field of their own driver row, trigger functions
reachable through the API, mutable search paths and buckets with no type or size limit
(migration 0019, applied live). Checked and sound: row security on every table, admin actions,
PayPal webhook verification and amount check, server-side pricing, tracking tokens, no secrets in
the browser bundle or git history, 0 known vulnerable packages. Left for the owner: turn on
leaked-password protection in Supabase Auth. Derion's reply to the December 24 questions is on
WhatsApp, which Claude can't read: the owner pastes it in.

**December 28, later: Derion's answers to the four questions** (WhatsApp, pasted by the owner):
(1) sell alcohol too: it was already visible in Gibbo's Beverages; (2) one store per order: a
basket now refuses another store's item and checkout refuses a mixed basket (also in
`create_order`); (3) 12% markup for both stores, adjustable in admin: the single markup setting
covers both, the live reprice waits on the owner's OK; (4) delivery stays separate; (5) new:
**15% GCT on the products only, not on delivery or service fees, shown on the receipt**: in the
basket, checkout, every order page and the receipt, with the rate in Admin → Rate, markup and
GCT. Migration 0020 runs after the code is live. Open question for Derion: many basic foods
are GCT-exempt in Jamaica; for now 15% applies to every item, as he asked.

**December 31: shipeastja.com is live on Hostinger.** The owner dropped Vercel (paused account).
The site runs as a Node.js app on the owner's Hostinger account (Business plan, user u543295433,
which also hosts an unrelated site: leave it alone). GitHub is connected in hPanel, so pushes to the
auto-deploy branch rebuild the site (it follows `main`). Hostinger's build servers refuse loopback connections, so `next.config.ts` runs
Turbopack's PostCSS in worker threads. Behind Hostinger's proxy `request.url` is `0.0.0.0:3000`,
so the public address comes from `NEXT_PUBLIC_SITE_URL` (`https://shipeastja.com`) and the
visitor's Host header; never build links or origin checks from `request.url`. Environment
variables are set in hPanel (`SUPABASE_SERVICE_ROLE_KEY` must be there or the build fails); the
PayPal keys are sandbox (`PAYPAL_ENV=sandbox`) until Derion's live keys arrive. Tested live: pages,
security headers, both stores, GCT, one store per order, a bank-transfer order and a PayPal
sandbox order (test orders deleted). `admin.shipeastja.com` in the DNS belongs to the other app.

**January 1, 2027: admin orders (launch blocker, Derion launches January 5).** `/admin/orders`
lists orders by what they need (To do, On the way, Delivered, Cancelled); each order page opens
with an oxblood "Next step" panel: confirm a bank transfer (amount must match the total;
recorded through `record_payment`), confirm, take it on as driver ("I'll shop and deliver it"),
start shopping, tick items (got it, not in stock, bought instead), receipt photo and J$ total,
set off, door photo and receiver, close; plus failed delivery, cancel and refund. Photos are
shrunk in the browser before upload. Migration 0021 applied live.

**January 1, later: order emails.** Each step emails the sender once (bank transfer details,
payment received, shopped with the receipt link, on the way, delivered with the door photo,
couldn't deliver, cancelled, refunded), and Derion gets an alert for each new bank-transfer
order and each paid order (`src/lib/email/`, log table `order_emails`, migration 0022 applied
live). It sends through Resend (`RESEND_API_KEY`) or any SMTP mailbox (`SMTP_*`); with
neither set, nothing is sent and orders still work. **Not sending on the live site until the
owner adds one of those in hPanel** (plus `EMAIL_FROM`, `ORDER_ALERT_EMAIL`). Still missing
before launch: that mailbox or key, our own sender for sign-up emails (the same SMTP details go
into Supabase Auth), live PayPal keys, and approval of the draft legal
pages.

**January 1, later: site-wide sections for trust and search (the owner's gift to Derion).**
Shared sections in `src/components/sections/`: a breadcrumb trail with BreadcrumbList data on
every guide page, "Why families trust ShipEast" (six true facts), "ShipEast at a glance" (a
receipt-style ledger counted live: products, stores, departments, parishes, communities,
cut-off, rate, GCT), "The stores we shop at for you" (PriceSmart and Gibbo with live counts),
"What you will see as your order moves" (the tracker stages), and "Keep exploring" (photo links
to the next guide pages). The footer gained "Pay in US dollars" badges, a secure-checkout line and
a WhatsApp link; the support button now uses the official WhatsApp logo and colours. Search data
added: FAQPage on the question blocks, WebSite with a site search box.

**January 1, later: polish v1 (softness, smoothness, liveness).** Corners one step rounder
(buttons and inputs 12px, cards 16px, panels 20px); every button's hover colour slides in, with a
soft shadow and a gentle press; inputs get a soft focus glow; link cards lift (`soft-lift`).
In-page links scroll smoothly (`data-scroll-behavior="smooth"`). The FAQ lists on /faq and
/delivery glide open and shut like the home one, and every native `<details>` glides where the
browser can. Moving between pages shows a thin signal-red loading line at the top and the new
page fades up into place (`src/components/motion/route-motion.tsx`). Guide-page sections rise in
as they scroll into view (CSS scroll-driven `scroll-reveal`), a back-to-top button appears on long
pages, and the top strip shows a live "Same-day orders open, 2h 10m left" chip in Jamaica time.
Section spacing is tighter (48-64px) and every page column lines up with the header edge
(`--container-page` is now 80rem).

**January 1, later: SEO, AEO and GEO** (`docs/seo/PLAN.md`). Keyword-led titles, 140-160
character descriptions, canonicals and share cards on every page (`src/lib/seo.ts`); one business
entity in the schema (address, phone, TRN, hours, payment), HowTo, Service, Product, Blog and
BlogPosting data; robots.txt welcomes the AI crawlers and blocks private pages; the sitemap has
priorities and the blog; `/llms.txt` and `/llms-full.txt` are built from live data; `/blog` has six
guides. Owner: verify Search Console and Bing (env `GOOGLE_SITE_VERIFICATION`,
`BING_SITE_VERIFICATION`), submit the sitemap, set up a Google Business Profile.

**January 2: family updates by WhatsApp, not SMS** (owner's call). Every page now says the
family gets a WhatsApp message when the driver sets off and when it is delivered (or a call if
they have no WhatsApp); no Twilio. There is no WhatsApp API: the admin order page shows
"Message the family on WhatsApp" at the shopped, on-the-way and delivered steps, which opens
WhatsApp with the message written (`src/lib/admin/family-whatsapp.ts`); Derion presses send from
ShipEast's number.

**January 2, later: home v4, the shop window** (owner: the home page felt messy, crowded and
static; `docs/home-v4/PLAN.md`). Nine sections instead of fifteen: a crimson hero with eight real
Jamaican pantry products on white tiles, a four-part promise bar, twelve department tiles with real
pack shots and a crimson bottom edge, a white store band, a "Jamaican favourites" rail with arrows,
simpler basket cards, one oxblood proof band with the three steps, the FAQ, and a delivery card.
Cut from the home page: the trust strip, at-a-glance ledger, green Jamaica band, gift band and
closing block. Curated pictures live in `src/lib/home-picks.ts` with copies in
`public/home/products/`. The header search button now nests inside its field, the basket is a quiet
44px button that turns crimson once it holds items, the footer shows the real PayPal, Visa,
Mastercard and Amex marks, and the cookie notice is a corner card on desktop.

**January 2, later: every page in the home v4 look** (owner liked home v4: "plan and do all the
pages... each page must follow the things homepage have"). The rule set is `docs/PAGE-RULES.md`
(MUST for every page), with the shared kit in `src/components/ui/` (`kit.ts`, `page-section.tsx`).
Plans per group are in `docs/pages-v4/`: shop, guides, content and help, and flows (basket,
checkout, sign-in, account; look only, logic unchanged). Every page has its own opening. Repeated
trust blocks are cut (AtAGlance only on /about), and old page components are deleted.

**Done before this** (details in `docs/HANDOFF.md` and `docs/DESIGN-DECISIONS.md`): design
system (#20), brain and skills (#21, #22), earlier home, header and footer (#23), `/shop`,
`/baskets`, `/how-it-works`, `/about` (#24), light header, heroes and the shop listing
(#25–#27). Phases 0–5 of `docs/PLAN.md` are built on demo data; the driver app (Phase 6) and
admin panel (Phase 7) are not started.

**Waiting on the owner or Derion:**

- Owner: review the home page again; run migrations `0013_product_aisles.sql` and
  `0014_client_grocery_aisles.sql`; fix GitHub Actions (no runner assigned, an account
  setting). The same-day wording on the other pages still needs the softer line when each
  page is redone.
- Derion: final prices and markup, exchange rate, delivery fees and cut-off times, basket
  contents, bank transfer details, TRN and registered address, business hours, WhatsApp
  message wording, a consented driver photo.

**How to resume:**

1. Read this file, `docs/HANDOFF.md`, `docs/CLIENT-NOTES.md` and `CLAUDE.md`.
2. If the owner has given feedback on the home page, act on it. Otherwise wait.
