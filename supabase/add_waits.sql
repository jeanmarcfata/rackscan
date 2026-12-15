-- =====================================================================
-- RackScan · add the "I had to wait" button to an EXISTING Supabase project
--
-- How to use: Supabase → SQL Editor → New query → paste this whole file → Run.
-- It keeps all your data. Safe to run more than once.
-- (New projects don't need it: setup_fr.sql / setup_en.sql already include it.)
-- =====================================================================

begin;

create table if not exists public.waits (
  id bigint generated always as identity primary key,
  machine_id text not null references public.machines(id) on delete cascade,
  device_id text not null check (char_length(device_id) between 4 and 64),
  created_at timestamptz not null default now()
);
create index if not exists waits_machine_idx on public.waits (machine_id, device_id, created_at desc);

-- Members can't backdate a tap, and the same phone can't tap the same machine twice within an hour.
create or replace function public.waits_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(auth.role(), '') in ('anon', 'authenticated') then new.created_at := now(); end if;
  if exists (select 1 from public.waits w where w.machine_id = new.machine_id and w.device_id = new.device_id
             and w.created_at > new.created_at - interval '1 hour' and w.created_at <= new.created_at) then
    raise exception 'already noted in the last hour';
  end if;
  return new;
end $$;
drop trigger if exists waits_guard on public.waits;
create trigger waits_guard before insert on public.waits for each row execute function public.waits_guard();

-- Totals for the dashboard: taps per machine and per hour of the day (Swiss time), last 30 days
create or replace view public.wait_stats with (security_invoker = on) as
  select machine_id, extract(hour from created_at at time zone 'Europe/Zurich')::int as hour, count(*) as n
  from public.waits where created_at > now() - interval '30 days' group by 1, 2;

-- Member value per machine over 12 months (same period as repair costs): likes, dislikes, waits
create or replace view public.machine_value_12m with (security_invoker = on) as
  select m.id as machine_id,
    (select count(*) from public.ratings r where r.machine_id = m.id and r.value = 1 and r.created_at > now() - interval '365 days') as likes,
    (select count(*) from public.ratings r where r.machine_id = m.id and r.value = -1 and r.created_at > now() - interval '365 days') as dislikes,
    (select count(*) from public.waits w where w.machine_id = m.id and w.created_at > now() - interval '365 days') as waits
  from public.machines m;

alter table public.waits enable row level security;
drop policy if exists "waits: add" on public.waits;
create policy "waits: add" on public.waits for insert to anon, authenticated with check (true);
drop policy if exists "waits: staff read" on public.waits;
create policy "waits: staff read" on public.waits for select to authenticated using (public.is_admin());
revoke all on public.waits, public.wait_stats, public.machine_value_12m from anon;
revoke all on public.waits from authenticated;
grant insert on public.waits to anon, authenticated;
grant select on public.waits, public.wait_stats, public.machine_value_12m to authenticated;
revoke execute on function public.waits_guard() from public, anon, authenticated;

commit;
