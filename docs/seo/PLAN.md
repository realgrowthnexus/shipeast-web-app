# SEO, AEO and GEO plan: ShipEast Shop & Send

Written January 1, 2027, when the site was prepared for search engines and AI answer engines ahead
of the January 5 launch. It covers classic search (Google, Bing), answer engines (Google AI
Overviews, featured snippets, People Also Ask) and generative engines (ChatGPT, Claude,
Perplexity, Gemini, Copilot).

## 1. Audit: what we found

| Area                    | Before                                                                   | After                                                                                          |
| ----------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Titles                  | Generic labels ("Shop", "Contact us") plus the 20-character brand suffix | Keyword-led titles, short `\| ShipEast` suffix, 45-60 characters                              |
| Descriptions            | 60-100 characters on most pages, several missing keywords                | 140-160 characters, answer the query, name the places and "US dollars"                        |
| Canonicals              | Only shop, product, basket and sign-in pages                             | Every indexable page, through `pageMetadata()` (`src/lib/seo.ts`)                              |
| Open Graph / X cards    | Inherited the home title and description                                 | Each page's own title, description and URL; articles get their cover at 1200 x 630             |
| Structured data         | LocalBusiness (region only), Product, FAQPage, BreadcrumbList            | Full LocalBusiness + Organization entity, HowTo, Service, Blog, BlogPosting, richer Product    |
| robots.txt              | Allowed all, blocked 6 private paths                                     | Blocks every private or per-visitor path; names and welcomes 13 AI crawlers                    |
| Sitemap                 | All pages at one priority, photo credits at 0.7, no dates                | Priorities by value to a sender, blog posts with `lastModified`, photo credits at 0.1          |
| llms.txt                | None                                                                     | `/llms.txt` and `/llms-full.txt`, built from live data                                         |
| Search Console and Bing | No verification hook                                                     | `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` environment variables                  |
| Content for questions   | No articles                                                              | `/blog` with 6 guides, each opening with a direct answer and ending with FAQs                  |
| Image alt text          | Checked: every `<img>` on every page has an alt (decorative ones empty)  | Unchanged; article covers use the registry's descriptive alt                                   |
| Headings                | One `h1` per page                                                        | Unchanged                                                                                      |

## 2. Who searches and what they type

The sender is a Jamaican abroad (USA first, then UK and Canada) looking after family at home. They
search in plain words, often on a phone, often with the place name.

| Intent                      | Keywords (primary first)                                                                                 | Page                                   |
| --------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| Core service                | send groceries to Jamaica, grocery delivery Jamaica, buy groceries for family in Jamaica                 | `/`                                    |
| How                         | how to send groceries to Jamaica, grocery delivery Jamaica from USA, send food to Jamaica from UK        | `/how-it-works`, guide 1               |
| Shop                        | order groceries online Jamaica, Jamaica online grocery                                                   | `/shop`                                |
| Store                       | PriceSmart Jamaica delivery, PriceSmart Kingston online, Gibbo Trading                                   | `/shop/pricesmart`, `/shop/gibbo`       |
| Department                  | household items delivery Jamaica, baby items Jamaica, pharmacy delivery Jamaica                          | `/shop/[department]`                   |
| Place                       | grocery delivery St. Thomas Jamaica, Morant Bay delivery, Yallahs delivery, Kingston grocery delivery    | `/delivery`, guides 4 and 5            |
| Gift                        | gift baskets Jamaica, care package Jamaica, Christmas hamper Jamaica, birthday basket Jamaica            | `/gifts`, `/baskets`, guide 3          |
| Routine                     | monthly groceries for mom in Jamaica, look after parents in Jamaica                                      | `/monthly`, guide 6                    |
| Comparison                  | barrel to Jamaica vs grocery delivery, send food without a barrel                                        | guide 2                                |
| Trust                       | is it safe, proof of delivery, pay in US dollars                                                         | `/faq`, `/about`                       |

Rules: one primary keyword per page, in the title, the description, the `h1` or first paragraph,
and one link to the page from elsewhere. No stuffing: copy is written for the sender first.

## 3. Titles and descriptions

All set through `pageMetadata({ title, description, path })` in `src/lib/seo.ts`, which also sets
the canonical, the Open Graph and the X card. Dynamic pages (stores, departments, products,
baskets, legal) build the same from their data, and `fitDescription()` trims to 160 characters at
a sentence end. The home title is absolute: "Send Groceries to Family in Jamaica | ShipEast Shop &
Send".

## 4. Structured data (schema.org)

| Where                 | Types                                                                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Every page (shell)    | `LocalBusiness` + `Organization` with `@id` `/#business`: name, other names, logo, street address, phone, email, TRN, hours, currency, payment, area served, contact point, WhatsApp as `sameAs`, slogan, `knowsAbout`; `WebSite` with a search action |
| Guide pages           | `BreadcrumbList`                                                                                                                                             |
| Home, `/faq`          | `FAQPage`                                                                                                                                                    |
| `/how-it-works`       | `HowTo` (six steps)                                                                                                                                          |
| `/delivery`           | `Service` with one `Offer` per parish (fee range in USD)                                                                                                     |
| Product pages         | `Product` (size, SKU, image, offer in USD, seller `#business`) + `BreadcrumbList`                                                                            |
| Basket pages          | `Product` with one offer + `BreadcrumbList`                                                                                                                  |
| `/blog`               | `Blog` listing every `BlogPosting`                                                                                                                           |
| Articles              | `BlogPosting` (headline, abstract = the short answer, dates, cover, publisher `#business`) + `FAQPage` + `BreadcrumbList`                                    |

Every offer and the business entity point to the same `@id`, so search engines and AI models join
the facts into one entity. No ratings or reviews are marked up: there are none yet, and inventing
them is banned.

## 5. Crawling and indexing

- `robots.txt` (`src/app/robots.ts`): allows the public site; disallows account, admin, driver,
  checkout, basket, order, tracking tokens, API, auth, sign-in and sign-up pages, maintenance and
  the style guide. In demo mode it disallows everything.
- `sitemap.xml` (`src/app/sitemap.ts`): guide pages, the blog and its posts, both stores, every
  department, every product (about 5,650), every basket and the legal pages. Search and basket
  pages stay out and carry `noindex`.
- Canonicals on every indexable page stop duplicate URLs (query strings, filters) from splitting
  ranking.

## 6. AI answer engines (AEO and GEO)

- **Let them in.** `robots.txt` names GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot,
  Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended,
  Applebot-Extended, Bingbot, DuckAssistBot and CCBot, and allows them the public site.
- **Give them the short version.** `/llms.txt` lists the key facts (who, what, where, stores,
  payment, rate, GCT, cut-off, proof, ask-first, contact, independence from the stores) and the
  pages to read; `/llms-full.txt` adds every community fee, the whole FAQ and each guide's answer.
  Both are built from the live database, so they never contradict the site.
- **Answer first.** Every article opens with "The short answer": two or three sentences a model
  can quote as they are, then detail, then FAQs.
- **Be one clear entity.** The same company name, address, phone, email and WhatsApp on every
  page, in the footer and in the schema.
- **Be specific and true.** Named places (Morant Bay, Yallahs, Port Morant, Bath...), named
  stores, the real cut-off and fees: specific facts are what generative engines cite.

## 7. The blog (`/blog`)

Six guides at launch, written from the sender's side, each with a cover photo, a contents list,
a sticky "Ready to send groceries?" box, FAQs and links into the shop and guides:

1. How to send groceries to family in Jamaica from abroad
2. Shipping a barrel to Jamaica vs buying groceries there
3. What to put in a care package for family in Jamaica
4. Grocery delivery in St. Thomas, Jamaica for families abroad
5. Send groceries to family in Kingston, Jamaica
6. Looking after elderly parents in Jamaica from abroad

Articles live in `src/lib/blog/posts.ts`. Next topics, one or two a month: back-to-school list
for Jamaica, Christmas hamper ideas, new baby basket checklist, how GCT and the exchange rate work
on an order, sending groceries from Canada, sending from the UK.

## 8. Launch steps for the owner (outside the code)

1. **Google Search Console:** add the domain property `shipeastja.com` (DNS TXT record in
   Hostinger), or the URL prefix property with the HTML tag: put the tag's code in hPanel as
   `GOOGLE_SITE_VERIFICATION` and redeploy. Then submit `https://shipeastja.com/sitemap.xml`.
2. **Bing Webmaster Tools:** import from Search Console, or set `BING_SITE_VERIFICATION`. Bing
   also feeds ChatGPT search and Copilot.
3. **Google Business Profile** for ShipEast Couriers & Bearer Service Ltd in Morant Bay, with the
   same name, address, phone and website: the strongest local signal there is.
4. Once real reviews exist (Google reviews), they can be shown and marked up. Not before.

## 9. Acceptance checklist

- [x] Every indexable page has a unique title, a 140-160 character description and a canonical.
- [x] Every page's share card shows its own title and description.
- [x] Schema validates (one business entity, no invented ratings).
- [x] `robots.txt`, `sitemap.xml`, `llms.txt` and `llms-full.txt` answer 200 on a production build.
- [x] Private pages are disallowed and noindexed.
- [x] Every image has an alt attribute.
- [x] Six guides with answer-first structure, FAQ markup and internal links.
- [ ] Search Console and Bing verified, sitemap submitted (owner).
