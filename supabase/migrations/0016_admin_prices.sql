-- 0016 Prices in Jamaican dollars, for the admin panel (December 2026).
-- ShipEast prices its shelf in J$ and the exchange rate moves daily, so each product now keeps
-- its J$ price. The USD price the shop charges is worked out from it:
--   price_cents = round(price_jmd × (1 + markup_percent / 100) ÷ jmd_per_usd × 100)
-- The admin panel saves both together, and "Reprice everything" redoes it after a rate change.
-- Safe to run again: adds only what is missing and never overwrites edits.

alter table public.products
  add column if not exists price_jmd int check (price_jmd is null or price_jmd >= 0);

-- Products from before this column get a J$ price from today's USD price and rate, so the
-- admin panel shows a figure for every row. The USD price itself is left as it is.
update public.products p
set price_jmd = round(p.price_cents * coalesce(
  (select (s.value ->> 'jmd_per_usd')::numeric from public.settings s where s.key = 'exchange_rate'),
  160
) / 100.0)
where p.price_jmd is null;

-- ShipEast's markup on the J$ shelf price, in percent. 0 until Derion confirms it.
insert into public.settings (key, value) values ('pricing', '{"markup_percent": 0}')
on conflict (key) do nothing;
