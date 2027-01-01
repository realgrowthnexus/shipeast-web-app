# SQL runbook

How to set up the Shop & Send database in Supabase. You run each file by hand in the
Supabase SQL editor, in order. Every file is safe to run again: re-running never deletes data
or overwrites edits made in the admin panel.

## Before you start

1. Create a new Supabase project for Shop & Send. It must be its own project, separate from
   the delivery app.
2. Open **SQL Editor → New query** in the Supabase dashboard.

## Run these files in order

Open each file on GitHub, copy all of it, paste it into a new query and press **Run**. Wait
for "Success" before moving to the next file.

| #   | File                                                       | What it does                                                                        |
| --- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1   | `supabase/migrations/0001_foundation.sql`                  | Extensions, status types and helper functions                                       |
| 2   | `supabase/migrations/0002_profiles.sql`                    | Profiles, roles, SE-CUS / SE-DRV ids, saved family addresses                        |
| 3   | `supabase/migrations/0003_catalogue.sql`                   | Categories, products, baskets, delivery zones, promo codes                          |
| 4   | `supabase/migrations/0004_drivers.sql`                     | Drivers and their online status                                                     |
| 5   | `supabase/migrations/0005_orders.sql`                      | Orders, items, payments, proof photos, audit trail, step enforcement                |
| 6   | `supabase/migrations/0006_content_and_ops.sql`             | Settings, FAQs, legal pages, contact messages, alerts                               |
| 7   | `supabase/migrations/0007_functions.sql`                   | Tracking-link lookup and driver actions                                             |
| 8   | `supabase/migrations/0008_row_level_security.sql`          | Who can read and change what                                                        |
| 9   | `supabase/migrations/0009_storage.sql`                     | Photo buckets and their access rules                                                |
| 10  | `supabase/migrations/0010_seed.sql`                        | Starting categories, parishes, settings and legal page slots                        |
| 11  | `supabase/migrations/0011_checkout.sql`                    | Placing orders, recording payments, tracking-link and order lookup                  |
| 12  | `supabase/migrations/0012_accounts.sql`                    | Sender accounts: link guest orders, email changes, address limit                    |
| 13  | `supabase/migrations/0013_product_aisles.sql`              | Aisles inside each department, for the shop's aisle filter                          |
| 14  | `supabase/migrations/0014_client_grocery_aisles.sql`       | Five grocery aisles from ShipEast's own price list                                  |
| 15  | `supabase/migrations/0015_client_answers_and_products.sql` | Derion's 58 products, J$160 rate, 3:00 PM cut-off, bank details                     |
| 16  | `supabase/migrations/0016_admin_prices.sql`                | J$ price on each product and the markup setting, for the admin panel                |
| 17  | `supabase/migrations/0017_delivery_areas.sql`              | St. Thomas delivery fee by community (Derion's 38 communities); checkout charges it |
| 18  | `supabase/migrations/0018_stores.sql`                      | Two stores (PriceSmart, Gibbo Trading), the catalogue import and one-step repricing |
| 19  | `supabase/migrations/0019_security_hardening.sql`          | Drivers change only their status; trigger functions off the API; upload limits      |
| 20  | `supabase/migrations/0020_gct_and_one_store.sql`           | 15% GCT on items (not delivery) at checkout; one store per order                    |
| 21  | `supabase/migrations/0021_admin_orders.sql`                | Staff add receipt and door photos, so orders can be run from the admin panel        |
| 22  | `supabase/migrations/0022_order_emails.sql`                | A log of order emails sent, so each step emails the sender (and Derion) only once   |

## Applied to the live database

On December 18, 2026, 0013, 0014, 0016 and the settings half of 0015 (rate, cut-off, bank,
contact, hamper) were applied to the `shipeast-web-app` Supabase project through the Supabase
connector. The products half of 0015 (Derion's 58 products) waits until the code that serves
their pictures from `public/products/` is live; run it then, and run the J$ backfill in 0016
again afterwards (it only fills rows that have no J$ price). That was done on December 18,
after PR #41 went live: the live shop has 80 products, all priced in J$.

**0017 must run after its code is live** (the community picker in the basket). It makes
checkout require a community in St. Thomas, so on the older code St. Thomas orders would be
refused.

**0018: two stores, and Gibbo Trading's catalogue.** Run it only after its code is live (the
shop reads more than 1,000 products page by page from that version on). Then:

1. Load the catalogue (5,586 products, 16 departments). The database fetches the file that
   `scripts/gibbo-catalogue.mjs` built:

   ```sql
   create extension if not exists http with schema extensions;
   select public.import_store_catalogue(
     (extensions.http_get('https://raw.githubusercontent.com/realgrowthnexus/shipeast-web-app/main/public/catalogue/gibbo.json')).content::jsonb
   );
   ```

2. Copy the photos. Gibbo's server refuses its photos when another site shows them, and its
   Cloudflare refuses requests from Supabase's servers, so the photos are fetched by
   `scripts/upload-store-photos.mjs` (two at a time, honest user agent) and posted to the
   `copy-store-photos` Edge Function, which stores each one in the `products` bucket and sets
   the product's `image_path`. The function's caller token is a one-off row in
   `private.photo_import_token`, checked by `public.check_photo_import_token` (service role
   only):

   ```sql
   create schema if not exists private;
   revoke all on schema private from public, anon, authenticated;
   create table if not exists private.photo_import_token (token text not null);
   insert into private.photo_import_token
     select encode(extensions.gen_random_bytes(24), 'hex')
     where not exists (select 1 from private.photo_import_token);
   create or replace function public.check_photo_import_token(t text)
   returns boolean language sql security definer set search_path = '' as $$
     select exists (select 1 from private.photo_import_token where token = t);
   $$;
   revoke all on function public.check_photo_import_token(text) from public, anon, authenticated;
   grant execute on function public.check_photo_import_token(text) to service_role;
   ```

   Deploy the function with JWT checks off, then run
   `IMPORT_TOKEN=<token> SUPABASE_URL=https://<project>.supabase.co node scripts/upload-store-photos.mjs done.txt`.
   Until a photo is copied, its card shows the department mark. Afterwards delete the
   function, then `drop function public.check_photo_import_token(text); drop table
private.photo_import_token;`.

   Done on December 25, 2026: 0018 applied December 24, catalogue loaded, and all 5,168 photos
   copied (418 Gibbo products have no photo on Gibbo's site and show the department mark).
   Cleaned up December 26: the token table and check function are dropped, and the function now
   refuses every request (410). Deleting it outright in the Supabase dashboard (Edge Functions)
   is optional tidying. To copy photos again later, redeploy it from this repo and redo step 2.

To refresh prices and stock later, run `node scripts/gibbo-catalogue.mjs`, commit the file, and
run step 1 again (then step 2 for any new photos). A refresh never unhides a product the team
hid.

**0019: security hardening** (December 28, 2026, applied live through the Supabase connector).
A driver may only change their own online status; trigger functions can't be called through
the API; every helper has a fixed search path; photo buckets take only images (PDFs too for
driver documents), 5 MB for product photos and 10 MB for proof photos. It needs no code, so it
can run at any time. One setting is a dashboard switch, not SQL: **Authentication → Providers
→ Email → "Prevent use of leaked passwords"** should be on.

**0020: GCT and one store per order** (Derion's answers, December 2026). **Run it only after
its code is live.** Before 0020 the app reads no `tax` setting and charges no GCT, matching the
old checkout. 0020 adds the `tax` setting (15%), so the shop and the database both start
charging it once the settings cache refreshes (a few minutes). Orders placed in those minutes
may get "a price changed" and go through on the next try. It also stops an order from holding
items from both PriceSmart and Gibbo Trading. Tested on a scratch database with all 20 files:
GCT of USD$23.44 on USD$156.24 of items, none on delivery; old code refused; mixed stores
refused; a total without GCT refused by the table check.

**0021: admin orders** (January 1, 2027, applied live through the Supabase connector). Staff
may upload the till receipt and door photos and record them on an order, so the admin runs
every step from `/admin/orders` until the driver app exists. Policies only; safe at any time.
Tested live with a temporary admin and two test orders (the full path to "closed", and
cancel then refund); both orders, their photos and the temporary account were deleted, and the
order numbers restart at SE-10001.

**0022: order emails** (January 1, 2027, applied live through the Supabase connector). One
row per order and email kind; the app claims the row before sending, so a step reached twice
never emails twice. Server only (row security on, no policies). Safe at any time. Tested with a
local build against the live database and a local mail catcher: two test orders produced
every email (transfer instructions, alert to ShipEast, payment received, new paid order,
shopped, on the way, delivered, cancelled), each once.

## Admin accounts

The admin panel (`/admin`) lets in a signed-in user whose profile role is `admin`. To give
someone access, they sign up on the site first, then:

```sql
update public.profiles set role = 'admin' where email = 'their@email.com';
```

`info@shipeastja.com` is already an admin.

## After running them

1. **Make yourself an admin.** Sign up on the site first, then run this with your email:

   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```

2. **Copy three keys into Vercel** (Project Settings → Environment Variables). They are
   under **Project Settings → API** in Supabase:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (secret: never share it or paste it in chat)

Until those keys are set, the site runs in demo mode on placeholder data.

3. **Switch on payments.** Checkout only offers the methods that are set up.
   - **PayPal and cards:** in the PayPal developer dashboard, create a REST app and a webhook
     pointing at `https://shipeastja.com/api/paypal/webhook` with the events
     `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.DENIED`, `PAYMENT.CAPTURE.DECLINED`,
     `PAYMENT.CAPTURE.REFUNDED` and `PAYMENT.CAPTURE.REVERSED`. Then add to Vercel:
     `NEXT_PUBLIC_PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` (secret), `PAYPAL_WEBHOOK_ID`, and
     `PAYPAL_ENV=live` once you leave sandbox testing.
   - **Bank transfer:** until the admin panel is ready, fill in the account with this query
     (bank transfer stays hidden while the bank name, account name or number is empty):

     ```sql
     update public.settings set value = jsonb_build_object(
       'bank_name', 'Bank name', 'account_name', 'ShipEast Couriers & Bearer Service Ltd',
       'account_number', '000000000', 'branch', 'Branch', 'account_type', 'Savings',
       'currency', 'USD', 'notes', '')
     where key = 'bank_transfer';
     ```

4. **Set up sign-in emails** (Supabase → Authentication).
   - **URL Configuration:** Site URL `https://shipeastja.com`. Add
     `https://shipeastja.com/auth/confirm` to Redirect URLs (and your Vercel preview address
     followed by `/auth/confirm` if you test there).
   - **Sign In / Providers → Email:** keep **Confirm email** on. Set the minimum password
     length to 8.
   - **Email Templates:** use the branded ShipEast emails in `supabase/templates/`. For each
     one, set the subject, switch the editor to **Source**, delete what's there and paste the
     whole file. Their links already point at `/auth/confirm` with a token hash, so they work
     even when someone opens the email on another device.

     | Supabase template    | Subject                           | File                                     |
     | -------------------- | --------------------------------- | ---------------------------------------- |
     | Confirm signup       | `Confirm your ShipEast account`   | `supabase/templates/confirm-signup.html` |
     | Reset password       | `Reset your ShipEast password`    | `supabase/templates/reset-password.html` |
     | Change email address | `Confirm your new ShipEast email` | `supabase/templates/change-email.html`   |

   - **SMTP:** Supabase's built-in email only sends a few messages an hour. Before launch, add
     Resend under **Project Settings → Authentication → SMTP** so sign-up emails come from
     ShipEast and aren't held back.

5. **Set `BASKET_SECRET`** in Vercel to any random string of 32 or more characters
   (for example the output of `openssl rand -base64 32`). It signs the basket cookie.

## Placeholders to replace later

The seed file uses placeholder delivery fees (St. Thomas USD$8, Kingston USD$10), a 1:00 PM
same-day cut-off, a USD$25 minimum order and an exchange rate of J$157 per US dollar. Change
them in the admin panel once ShipEast confirms the real values.

The starting aisle names (for example Rice & grains, Canned goods) are a first draft; rename or
add aisles in the admin panel once ShipEast's real product list is in. Renaming keeps shared
shop links working.

## Checked before hand-over

Each migration has been run twice in a row on PostgreSQL 16 with Supabase-style `auth` and
`storage` schemas. Tests confirmed that:

- a driver can't mark an order shopped without a receipt photo, or delivered without a door
  photo and the receiver's name
- a driver can't close an order or change prices or totals
- senders see only their own orders, and guests reach an order only by its tracking link
- nobody can promote themselves to admin
- an order is always repriced from the database, so a changed price, a closed parish, an
  unavailable item or a used-up promo code stops the order with a clear message
- a payment is only marked paid when the amount matches the order total, and a repeated
  PayPal notice is harmless
- a guest order moves into an account only after that account's email is confirmed
- a sender can change their name, phone and message choices, but not their role, customer
  id or email on the profile directly
