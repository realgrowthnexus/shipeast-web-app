-- 0017 Delivery fee by community.
--
-- Derion charges St. Thomas per community, in J$ (his rate sheet of December 8, 2026: from
-- J$1,000 to J$3,000, from two bases, Morant Bay and Yallahs). A community on both lists takes
-- the lower fee. A parish with active communities asks the sender to pick one in the basket,
-- and create_order charges that community's fee at today's exchange rate. Parishes with no
-- communities (Kingston for now) keep their flat fee. Admins edit the list in /admin/zones.
-- Safe to run more than once.

create table if not exists public.delivery_areas (
  id uuid primary key default gen_random_uuid(),
  zone_id uuid not null references public.delivery_zones (id) on delete cascade,
  name text not null check (length(btrim(name)) between 1 and 80),
  fee_jmd int not null check (fee_jmd between 0 and 100000),
  active boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

-- One community per name in a parish, whatever the capitals.
create unique index if not exists delivery_areas_zone_name_idx
  on public.delivery_areas (zone_id, lower(name));

drop trigger if exists delivery_areas_touch on public.delivery_areas;
create trigger delivery_areas_touch before update on public.delivery_areas
  for each row execute function public.touch_updated_at();

alter table public.delivery_areas enable row level security;

drop policy if exists "delivery_areas: public read" on public.delivery_areas;
create policy "delivery_areas: public read" on public.delivery_areas for select to anon, authenticated
  using (true);

drop policy if exists "delivery_areas: admin write" on public.delivery_areas;
create policy "delivery_areas: admin write" on public.delivery_areas for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

alter table public.orders add column if not exists area_id uuid
  references public.delivery_areas (id) on delete set null;

-- Derion's St. Thomas communities. Existing rows (edited in admin) are left alone.
insert into public.delivery_areas (zone_id, name, fee_jmd, sort)
select z.id, v.name, v.fee_jmd, v.sort
from (values
  ('Airy Castle', 2500, 1),
  ('Bath', 3000, 2),
  ('Botany Bay', 1500, 3),
  ('Easington', 1500, 4),
  ('Eight Mile', 2300, 5),
  ('Fourteen Mile', 1200, 6),
  ('Friendship Pen', 2000, 7),
  ('Golden Grove', 2500, 8),
  ('Grants Pen', 1000, 9),
  ('Heartease', 1100, 10),
  ('Leith Hall', 2000, 11),
  ('Louden Hill', 1100, 12),
  ('Lyssons', 1200, 13),
  ('Morant', 1000, 14),
  ('Morant Bay', 1000, 15),
  ('Nine Mile', 2000, 16),
  ('Norris', 1200, 17),
  ('Pamphret', 1200, 18),
  ('Port Morant', 2000, 19),
  ('Prospect', 1800, 20),
  ('Retreat', 1500, 21),
  ('Roselle', 1500, 22),
  ('Seaforth', 2000, 23),
  ('Seven Mile', 2300, 24),
  ('Soho', 2000, 25),
  ('Somerset', 3000, 26),
  ('Spring Garden', 2000, 27),
  ('Style Hut', 2500, 28),
  ('Sunning Hill', 2500, 29),
  ('Ten Mile', 1800, 30),
  ('Twelve Mile', 1500, 31),
  ('Wheelerfield', 3000, 32),
  ('White Hall', 2500, 33),
  ('White Horses', 1000, 34),
  ('Woodburn', 1500, 35),
  ('Yallahs and Albion', 1000, 36),
  ('Yallahs Scheme', 1000, 37),
  ('York', 1500, 38)
) as v (name, fee_jmd, sort)
join public.delivery_zones z on z.parish = 'St. Thomas'
on conflict do nothing;

-- create_order from 0011, now charging the community's fee.
create or replace function public.create_order(p jsonb)
returns table (order_no text, tracking_token text)
language plpgsql security definer set search_path = '' as $$
declare
  v_zone public.delivery_zones;
  v_area public.delivery_areas;
  v_fee int;
  v_rate numeric;
  v_promo public.promo_codes;
  v_line jsonb;
  v_qty int;
  v_unit int;
  v_name text;
  v_size text;
  v_subtotal int := 0;
  v_discount int := 0;
  v_total int;
  v_items jsonb := '[]'::jsonb;
  v_order_id uuid;
  v_sort int := 0;
  v_today date := (now() at time zone 'America/Jamaica')::date;
  v_email text := lower(btrim(p #>> '{sender,email}'));
begin
  if jsonb_array_length(coalesce(p -> 'lines', '[]'::jsonb)) = 0 then
    raise exception 'EMPTY' using errcode = 'P0001';
  end if;

  select * into v_zone from public.delivery_zones z
  where z.id = (p ->> 'zone_id')::uuid and z.active;
  if not found then
    raise exception 'ZONE_CLOSED' using errcode = 'P0001';
  end if;

  -- A parish with communities charges the community's J$ fee at today's rate; the app works
  -- it out the same way (areaFeeCents). Other parishes charge their flat fee.
  v_fee := v_zone.fee_cents;
  if exists (select 1 from public.delivery_areas a where a.zone_id = v_zone.id and a.active) then
    select * into v_area from public.delivery_areas a
    where a.id = nullif(p ->> 'area_id', '')::uuid and a.zone_id = v_zone.id and a.active;
    if not found then
      raise exception 'AREA_CLOSED' using errcode = 'P0001';
    end if;
    select (s.value ->> 'jmd_per_usd')::numeric into v_rate
    from public.settings s where s.key = 'exchange_rate';
    if coalesce(v_rate, 0) <= 0 then
      raise exception 'UNKNOWN' using errcode = 'P0001';
    end if;
    v_fee := round(v_area.fee_jmd * 100.0 / v_rate)::int;
  end if;

  if (p ->> 'delivery_date')::date < v_today then
    raise exception 'DATE_PASSED' using errcode = 'P0001';
  end if;

  -- Price every line from the catalogue.
  for v_line in select * from jsonb_array_elements(p -> 'lines') loop
    v_qty := (v_line ->> 'quantity')::int;
    if v_qty is null or v_qty < 1 or v_qty > 20 then
      raise exception 'BAD_QUANTITY' using errcode = 'P0001';
    end if;

    if v_line ->> 'kind' = 'product' then
      select pr.price_cents, pr.name, pr.size into v_unit, v_name, v_size
      from public.products pr
      where pr.id = (v_line ->> 'id')::uuid and pr.status = 'visible';
    elsif v_line ->> 'kind' = 'basket' then
      select b.price_cents, b.name,
             'Ready-made basket, ' || (select sum(bi.quantity) from public.basket_items bi where bi.basket_id = b.id) || ' items'
      into v_unit, v_name, v_size
      from public.baskets b
      where b.id = (v_line ->> 'id')::uuid and b.status = 'visible'
        and not exists (
          select 1 from public.basket_items bi join public.products pr on pr.id = bi.product_id
          where bi.basket_id = b.id and pr.status <> 'visible'
        );
    else
      raise exception 'BAD_LINE' using errcode = 'P0001';
    end if;

    if v_unit is null then
      raise exception 'ITEM_UNAVAILABLE' using errcode = 'P0001';
    end if;

    v_subtotal := v_subtotal + v_unit * v_qty;
    v_items := v_items || jsonb_build_object(
      'kind', v_line ->> 'kind', 'id', v_line ->> 'id', 'name', v_name, 'size', v_size,
      'unit', v_unit, 'quantity', v_qty, 'sort', v_sort
    );
    v_sort := v_sort + 1;
    v_unit := null;
  end loop;

  if v_subtotal < v_zone.min_order_cents then
    raise exception 'BELOW_MINIMUM' using errcode = 'P0001';
  end if;

  -- Promo code: same rules as the basket page, plus usage limits that only the database knows.
  if coalesce(p ->> 'promo_code', '') <> '' then
    select * into v_promo from public.promo_codes pc
    where pc.code = upper(btrim(p ->> 'promo_code')) and pc.active
      and (pc.starts_at is null or pc.starts_at <= now())
      and (pc.ends_at is null or pc.ends_at > now())
    for update;
    if not found or v_subtotal < v_promo.min_order_cents then
      raise exception 'PROMO_INVALID' using errcode = 'P0001';
    end if;
    if v_promo.max_uses is not null
       and (select count(*) from public.promo_redemptions r where r.promo_code_id = v_promo.id) >= v_promo.max_uses then
      raise exception 'PROMO_USED_UP' using errcode = 'P0001';
    end if;
    if (select count(*) from public.promo_redemptions r
        where r.promo_code_id = v_promo.id and lower(r.sender_email) = v_email) >= v_promo.max_uses_per_customer then
      raise exception 'PROMO_ALREADY_USED' using errcode = 'P0001';
    end if;
    v_discount := least(
      v_subtotal,
      coalesce(round(v_subtotal * v_promo.percent_off / 100.0)::int, v_promo.amount_off_cents)
    );
  end if;

  v_total := v_subtotal - v_discount + v_fee;

  if (p #>> '{expect,subtotal_cents}')::int is distinct from v_subtotal
     or (p #>> '{expect,discount_cents}')::int is distinct from v_discount
     or (p #>> '{expect,delivery_fee_cents}')::int is distinct from v_fee
     or (p #>> '{expect,total_cents}')::int is distinct from v_total then
    raise exception 'PRICE_CHANGED' using errcode = 'P0001';
  end if;

  insert into public.orders (
    customer_id, sender_name, sender_email, sender_phone,
    recipient_name, recipient_phone, street, community, parish, landmark, delivery_notes,
    zone_id, area_id, delivery_date, substitution_rule, gift_message,
    subtotal_cents, delivery_fee_cents, discount_cents, total_cents, jmd_per_usd,
    promo_code_id, payment_method
  ) values (
    nullif(p ->> 'customer_id', '')::uuid,
    p #>> '{sender,name}', v_email, nullif(p #>> '{sender,phone}', ''),
    p #>> '{recipient,name}', p #>> '{recipient,phone}', p #>> '{recipient,street}',
    coalesce(v_area.name, p #>> '{recipient,community}'), v_zone.parish, coalesce(p #>> '{recipient,landmark}', ''),
    coalesce(p #>> '{recipient,notes}', ''),
    v_zone.id, v_area.id, (p ->> 'delivery_date')::date, (p ->> 'substitution_rule')::public.substitution_rule,
    nullif(p ->> 'gift_message', ''),
    v_subtotal, v_fee, v_discount, v_total, (p ->> 'jmd_per_usd')::numeric,
    v_promo.id, (p ->> 'payment_method')::public.payment_method
  )
  returning id into v_order_id;

  insert into public.order_items (order_id, product_id, basket_id, name, size, unit_price_cents, quantity, sort)
  select v_order_id,
         case when i ->> 'kind' = 'product' then (i ->> 'id')::uuid end,
         case when i ->> 'kind' = 'basket' then (i ->> 'id')::uuid end,
         i ->> 'name', i ->> 'size', (i ->> 'unit')::int, (i ->> 'quantity')::int, (i ->> 'sort')::int
  from jsonb_array_elements(v_items) i;

  if v_promo.id is not null then
    insert into public.promo_redemptions (promo_code_id, order_id, customer_id, sender_email)
    values (v_promo.id, v_order_id, nullif(p ->> 'customer_id', '')::uuid, v_email);
  end if;

  return query select o.order_no, o.tracking_token from public.orders o where o.id = v_order_id;
end $$;

revoke all on function public.create_order(jsonb) from public, anon, authenticated;
grant execute on function public.create_order(jsonb) to service_role;
