# Client notes: what Derion asked for

Read from the full WhatsApp history (April 14 to November 12, 2026), the proposal, scope, quote
and checklist PDFs, his two policy PDFs (August 22), his policy and content brief (November 3)
and his PriceSmart price list. Written November 13, 2026. No passwords or keys belong in this
file: the chat contains several, and he was told to change them.

## What he wants

A website at shipeastja.com where a Jamaican overseas buys groceries and essentials for
family already in Jamaica. A ShipEast driver buys the items locally (mainly PriceSmart) and
delivers to the door. **Nothing is shipped; no customs.** He corrected this twice (May 14,
July 29), so it must be unmistakable on the site.

- Model to beat: **grocerylistjamaica.com** (resells PriceSmart at a markup plus a service fee).
- Layout he pointed at: **upercart.com** (September 20): a storefront with banners, category
  tiles with product pictures, and product rails with prices.
- Local competitor: **revvcouriers.com** (St. Thomas, launched October 10; red and yellow).
- He wants to **edit supermarket prices himself** in the admin panel (November 12).

## The deal

Quote: USD$1,500 fixed for the launch system; five add-ons (USD$600) not confirmed. Paid so
far: USD$350. Budget is tight; he pays in small parts. The Flutter delivery app is a separate,
finished project.

## Taste and rules he stated

- Red is the brand. "My RED should stand out, the white just looks regular." Plain red on
  white is "not premium"; he likes "red mixed with a little black" and a glossy feel.
- Early font wish for the app: Montserrat Black headings, Nunito Black buttons, Inter body,
  Dancing Script accents. So: heavy, rounded, friendly, with a script accent.
- Company name: ShipEast Couriers & Bearer Service Ltd ("Service", singular).
- `J$3,100`, `USD$31`, `July 31, 2026`, `1-876-123-1234`, Title Case names, "Groceries".
- IDs: `SE-CUS-XXXXXX`, `SE-DRV-XXXXXX`, never sequential; orders `SE-10428`.
- "Delivering to St. Thomas, Jamaica" or "Kingston, Jamaica" until they expand.
- Statuses are specific; "Pending" is only an admin filter. Never show placeholder numbers.

## Words he wrote for the site

- Banner: "Shop for Family in Jamaica. Order from overseas & we shop in Jamaica & deliver to
  their door."
- Earlier: "Order For Your Family In Jamaica. Living overseas? We shop and deliver everything
  your family needs in Jamaica."
- Tagline: "ShipEast: We Shop. We Deliver. We Care."
- Four steps: tell us what is needed; get a clear total; we shop and deliver; stay informed.
- Twelve FAQs and an About text are in his November 3 brief (not yet on the site).

## Contact details he gave

WhatsApp and phone 876-797-4301. Email info@shipeastja.com (his Terms) and a Gmail address
(his November brief): one must be chosen. Instagram @shipeast_couriers, TikTok @ShipeastJA,
Facebook "Shipeast Couriers".

## Where his newest material differs from what is built

1. Prices: his list is in J$ (PriceSmart price, GCT, ShipEast price); the app stores US cents
   with a placeholder rate. Markup not final.
2. Catalogue: about 63 grocery items in ten grocery categories (he says about 90 coming); the
   app has 22 demo products in four departments.
3. Product photos: his sheet embeds 57 PriceSmart catalogue images. The owner decided on
   November 13 to use them; 58 of his products are now in the demo catalogue with them.
4. Same-day: his November 3 brief says not to show a guaranteed same-day promise.
5. Substitution default: "Ask me first".
6. Policies: his texts are not on the legal pages yet; the August PDFs were written for the
   mobile app (cash on delivery, merchants) and need adapting.
7. Scope creep in his copy: "Book a delivery" and orders from people living in Jamaica.

## Still missing from him

Final prices and markup, exchange rate, delivery fees and cut-off times, basket contents, bank
transfer details, TRN and registered address, business hours.

## His answers of December 8, 2026 (email "question and answers")

Applied in the December 18 update (migration `0015`, demo settings, About and delivery pages):

- Exchange rate **J$160 = USD$1** for now; it moves daily with the Bank of Jamaica rate, so it
  must become an admin setting.
- Same-day cut-off **3:00 PM** (may change). Delivery is usually done within 1 to 3 hours. He
  confirmed the wording "same-day delivery once the cut-off time is met".
- Business hours **9:00 AM to 5:00 PM**. Sundays and public holidays are possible, not
  guaranteed, with 24 hours' notice and prior approval.
- Bank transfer: Scotiabank, New Kingston branch 50575; USD account 970077, JMD account
  970075 (published on the bank transfer page, as he intends).
- TRN 003-270-998; address Unit 40 Morant Bay Urban Centre, Morant Bay, St. Thomas.
- Email shown to customers: info@shipeastja.com. Owner section on About: yes, no photo yet.
- No Christmas Hamper this season. Facebook page: "Shipeast Couriers" (no link given yet).
- SMS to the family: "Hello [Name], Someone special overseas is thinking of you! [Sender] has
  purchased some items for you through ShipeastJA and our delivery representative will
  contact you further for delivery instructions."

Received, not built yet:

- **St. Thomas delivery rates per community** (email "st thomas delivery rate", same day):
  J$1,000 to J$3,000 from two bases, Morant Bay (27 communities) and Yallahs (18). **Built
  December 19:** 38 communities once merged (a community on both lists takes the lower fee;
  "Yallahs Area" and "Yallahs/Albion" are one; Port Morant was listed at J$2,500 and J$2,000,
  so J$2,000). To confirm with him: the lower-fee rule and Port Morant. Kingston rates are
  still to come; Kingston keeps its flat fee until then.
- Products: an Excel sheet with the rest (about 90 in all) and basket contents are to follow.
- Policy and terms text for the website: to follow.

**Needs the owner's call (scope and price beyond the USD$1,500 launch quote):**

1. New top-level departments: Groceries & Essentials, Cooking Gas, Hardware & Building
   Supplies, Pharmacy & Health, Food & Restaurants, Appliances & Electronics, Gifts &
   Occasions, with 16 grocery sub-categories. "Food & Restaurants" clashes with the project
   rule against restaurants and menus.
2. People in Jamaica ordering too ("Book a delivery"), with a country chooser: Jamaica shows
   J$ prices, every other country USD. He calls Jamaican delivery his core product.
3. A special offers / discounts section.
4. Sunday and holiday delivery requests that alert staff and admin.
5. Driver sign-up that publishes the driver's photo and vehicle to the customer.
