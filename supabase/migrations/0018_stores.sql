-- 0018 Two stores: PriceSmart and Gibbo Trading (December 2026).
-- Derion wants to show where each product is bought. Every department, aisle and product now
-- belongs to one store. The four existing departments and their products are PriceSmart's.
-- Gibbo Trading's Windward Road catalogue (5,586 products, 16 departments) is loaded from
-- `public/catalogue/gibbo.json` by `import_store_catalogue` (see the runbook, 0018).
-- Safe to run again: adds only what is missing.

alter table public.categories
  add column if not exists store text not null default 'pricesmart'
    check (store in ('pricesmart', 'gibbo'));

alter table public.products
  add column if not exists store text not null default 'pricesmart'
    check (store in ('pricesmart', 'gibbo')),
  -- The store's own product id and page, so a later import updates the same rows.
  add column if not exists source_ref text,
  add column if not exists source_url text,
  -- The store's own photo. Gibbo's server refuses photos shown on other sites, so each one is
  -- copied once into the `products` bucket (`image_path`) by the `copy-store-photos` function.
  add column if not exists source_image_url text,
  add column if not exists image_copy_started_at timestamptz;

create unique index if not exists products_store_source_ref_idx
  on public.products (store, source_ref) where source_ref is not null;
create index if not exists products_store_idx on public.products (store) where status <> 'hidden';
create index if not exists categories_store_idx on public.categories (store, sort);

-- Loads (or refreshes) one store's catalogue from the JSON the import script writes.
-- Departments and aisles are matched by slug, products by the store's own id. A refresh updates
-- names, sizes, J$ prices, stock and photos; a product the team hid stays hidden, and a product
-- the store no longer lists is marked out of stock. USD prices are worked out from today's rate
-- and markup, the same sum as the admin panel. Returns a one-line summary.
create or replace function public.import_store_catalogue(doc jsonb)
returns text language plpgsql set search_path = '' as $$
declare
  v_store text := doc ->> 'store';
  v_rate numeric := coalesce(
    (select (s.value ->> 'jmd_per_usd')::numeric from public.settings s where s.key = 'exchange_rate'),
    160);
  v_markup numeric := coalesce(
    (select (s.value ->> 'markup_percent')::numeric from public.settings s where s.key = 'pricing'),
    0);
  v_products int;
  v_gone int;
begin
  if v_store is null or v_store not in ('pricesmart', 'gibbo') then
    raise exception 'Unknown store %', v_store;
  end if;

  insert into public.categories (slug, name, description, sort, store, visible)
  select d ->> 'slug', d ->> 'name', d ->> 'description', (d ->> 'sort')::int, v_store, true
  from jsonb_array_elements(doc -> 'departments') d
  on conflict (slug) do update
    set name = excluded.name, description = excluded.description, sort = excluded.sort,
        store = excluded.store, updated_at = now();

  insert into public.aisles (category_id, slug, name, sort)
  select c.id, a ->> 'slug', a ->> 'name', (a ->> 'sort')::int
  from jsonb_array_elements(doc -> 'aisles') a
  join public.categories c on c.slug = a ->> 'dept'
  on conflict (category_id, slug) do update
    set name = excluded.name, sort = excluded.sort, updated_at = now();

  create temporary table import_rows on commit drop as
  select
    p ->> 'ref' as ref,
    p ->> 'slug' as slug,
    p ->> 'name' as name,
    coalesce(p ->> 'size', '') as size,
    coalesce(p ->> 'desc', '') as description,
    c.id as category_id,
    a.id as aisle_id,
    (p ->> 'jmd')::int as price_jmd,
    (p ->> 'stock')::boolean as in_stock,
    p ->> 'img' as source_image_url,
    p ->> 'url' as source_url
  from jsonb_array_elements(doc -> 'products') p
  join public.categories c on c.slug = p ->> 'dept'
  left join public.aisles a on a.category_id = c.id and a.slug = p ->> 'aisle';

  -- A slug another store already uses gets the store's name on the end.
  update import_rows r set slug = r.slug || '-' || v_store
  where exists (
    select 1 from public.products x
    where x.slug = r.slug and (x.store <> v_store or x.source_ref is distinct from r.ref)
  );

  insert into public.products as t (
    slug, name, size, description, category_id, aisle_id, price_jmd, price_cents, status,
    source_image_url, store, source_ref, source_url, price_checked_at)
  select r.slug, r.name, r.size, r.description, r.category_id, r.aisle_id, r.price_jmd,
    round(r.price_jmd * (1 + v_markup / 100) / v_rate * 100)::int,
    (case when r.in_stock then 'visible' else 'out_of_stock' end)::public.product_status,
    r.source_image_url, v_store, r.ref, r.source_url, now()
  from import_rows r
  on conflict (store, source_ref) where source_ref is not null do update
    set name = excluded.name, size = excluded.size, category_id = excluded.category_id,
        aisle_id = excluded.aisle_id, price_jmd = excluded.price_jmd,
        price_cents = excluded.price_cents, source_image_url = excluded.source_image_url,
        -- A new photo at the store is copied again.
        image_path = case when t.source_image_url is distinct from excluded.source_image_url
          then null else t.image_path end,
        source_url = excluded.source_url, price_checked_at = now(), updated_at = now(),
        status = case when t.status = 'hidden' then t.status else excluded.status end;
  get diagnostics v_products = row_count;

  update public.products p set status = 'out_of_stock', updated_at = now()
  where p.store = v_store and p.source_ref is not null and p.status = 'visible'
    and not exists (select 1 from import_rows r where r.ref = p.source_ref);
  get diagnostics v_gone = row_count;

  return format('%s: %s products loaded, %s no longer listed', v_store, v_products, v_gone);
end $$;

-- Only the database owner runs imports (the SQL editor or the connector), never the site.
revoke all on function public.import_store_catalogue(jsonb) from public, anon, authenticated;

-- The next photos to copy, claimed so parallel copiers never take the same row. A claim older
-- than 10 minutes (a copier that died) is taken again. Used by `copy-store-photos` only.
create or replace function public.claim_store_photos(batch int)
returns table (id uuid, store text, source_ref text, source_image_url text)
language sql set search_path = '' as $$
  update public.products p set image_copy_started_at = now()
  where p.id in (
    select x.id from public.products x
    where x.image_path is null and x.source_image_url is not null
      and (x.image_copy_started_at is null or x.image_copy_started_at < now() - interval '10 minutes')
    order by x.id
    limit batch
    for update skip locked)
  returning p.id, p.store, p.source_ref, p.source_image_url;
$$;

revoke all on function public.claim_store_photos(int) from public, anon, authenticated;
grant execute on function public.claim_store_photos(int) to service_role;

-- "Reprice everything" in one statement: with 5,000+ products, a request per row is too slow.
-- Runs as the signed-in admin (row-level security still checks the update). Same sum as
-- `usdCentsFromJmd` in src/lib/admin/pricing.ts.
create or replace function public.reprice_products(jmd_per_usd numeric, markup_percent numeric)
returns int language plpgsql security invoker set search_path = '' as $$
declare v_count int;
begin
  if not public.is_admin() then raise exception 'Only an admin can reprice the shop'; end if;
  if jmd_per_usd is null or jmd_per_usd <= 0 then raise exception 'The exchange rate must be above 0.'; end if;
  update public.products
  set price_cents = round(price_jmd * (1 + markup_percent / 100) / jmd_per_usd * 100)::int,
      updated_at = now()
  where price_jmd is not null;
  get diagnostics v_count = row_count;
  return v_count;
end $$;

revoke all on function public.reprice_products(numeric, numeric) from public, anon;
grant execute on function public.reprice_products(numeric, numeric) to authenticated;
