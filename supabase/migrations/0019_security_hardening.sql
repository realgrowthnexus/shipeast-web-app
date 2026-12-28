-- 0019: security hardening after the December 28, 2026 audit. Safe to run more than once.
--
-- 1. A driver may change only their own online status on their driver row, not their zones,
--    plate, licence dates or whether they are active. Staff and admins change the rest.
-- 2. Trigger functions can't be called through the public API (/rest/v1/rpc). They only run as
--    triggers, which needs no EXECUTE grant.
-- 3. Every helper function gets a fixed search_path (Supabase advisor 0011).
-- 4. Storage buckets only take images (and PDFs for driver documents), with a size cap.

-- 1. Drivers: own status only -------------------------------------------------------------

create or replace function public.guard_driver_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- The service key and the SQL editor have no auth.uid(); staff and admins may change anything.
  if auth.uid() is null or public.is_staff() then
    return new;
  end if;
  if new.id is distinct from old.id
     or new.vehicle is distinct from old.vehicle
     or new.plate is distinct from old.plate
     or new.zone_ids is distinct from old.zone_ids
     or new.active is distinct from old.active
     or new.licence_expires_on is distinct from old.licence_expires_on
     or new.insurance_expires_on is distinct from old.insurance_expires_on
     or new.created_at is distinct from old.created_at then
    raise exception 'Drivers can only change their online status' using errcode = 'insufficient_privilege';
  end if;
  return new;
end $$;

drop trigger if exists drivers_guard on public.drivers;
create trigger drivers_guard
  before update on public.drivers
  for each row execute function public.guard_driver_update();

-- 2. Trigger functions are not API calls ------------------------------------------------------

do $$
declare f regprocedure;
begin
  for f in
    select p.oid::regprocedure
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prorettype = 'trigger'::regtype
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
end $$;

-- 3. Fixed search_path ---------------------------------------------------------------------

alter function public.track_driver_online() set search_path = '';
alter function public.touch_updated_at() set search_path = '';
alter function public.random_code(integer) set search_path = '';
alter function public.new_public_id(public.app_role) set search_path = '';
alter function public.guard_profile_update() set search_path = '';
alter function public.order_transition_allowed(public.order_status, public.order_status) set search_path = '';
alter function public.is_public_setting(text) set search_path = '';

-- 4. Storage: images only, with a size cap ---------------------------------------------------

update storage.buckets
   set file_size_limit = 5 * 1024 * 1024,
       allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
 where id in ('products', 'site');

update storage.buckets
   set file_size_limit = 10 * 1024 * 1024,
       allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
 where id in ('receipts', 'door-photos');

update storage.buckets
   set file_size_limit = 10 * 1024 * 1024,
       allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf']
 where id = 'driver-docs';
