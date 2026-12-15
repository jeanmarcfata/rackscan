#!/usr/bin/env node
/* Builds supabase/setup_fr.sql and supabase/setup_en.sql from sample-data.js.
   Run: node tools/make-sql.js   (only needed if you change the sample data) */
'use strict';
const fs = require('fs');
const path = require('path');
require(path.join(__dirname, '..', 'sample-data.js'));
const S = globalThis.RACKSCAN_SAMPLE;

const q = (s) => (s == null || s === '' ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
const ago = (min) => `now() - interval '${Math.max(1, Math.round(min))} minutes'`;

// "I had to wait" taps: one per phone per machine per hour, only staff can read them.
// Shared by the full setup and by supabase/add_waits.sql (adds this to an existing project without erasing data).
const WAITS = `create table if not exists public.waits (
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
revoke execute on function public.waits_guard() from public, anon, authenticated;`;

// Ideas board: staff put ideas to a vote; a member's own idea stays private (only staff see it) until they do.
// Members can vote only on ideas that are on the board. Shared by the full setup and by supabase/add_ideas_board.sql.
const IDEAS = `drop policy if exists "ideas: read" on public.suggestions;
create policy "ideas: read" on public.suggestions for select to anon, authenticated using (published);
drop policy if exists "ideas: staff read" on public.suggestions;
create policy "ideas: staff read" on public.suggestions for select to authenticated using (public.is_admin());
drop policy if exists "ideas: post" on public.suggestions;
create policy "ideas: post" on public.suggestions for insert to anon, authenticated
  with check (status = 'open' and reply is null and answered_at is null and not published);
drop policy if exists "ideas: staff propose" on public.suggestions;
create policy "ideas: staff propose" on public.suggestions for insert to authenticated with check (public.is_admin());
drop policy if exists "votes: one per phone" on public.votes;
create policy "votes: one per phone" on public.votes for all to anon, authenticated using (true)
  with check (exists (select 1 from public.suggestions s where s.id = suggestion_id and s.published));`;

const HEADER = `-- =====================================================================
-- RackScan · Supabase setup: tables, security rules, live updates, sample data
--
-- How to use: Supabase → SQL Editor → New query → paste this whole file → Run.
-- Running it again ERASES all RackScan data and reloads the sample data
-- (the staff e-mails in the admins table are kept).
-- =====================================================================

-- ▶ STEP 1 · Replace staff@example.com with the e-mail you will log in with.
--   Then create that same user in Supabase → Authentication → Users → Add user.
create table if not exists public.admins (email text primary key);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
insert into public.admins (email) values (lower('staff@example.com')) on conflict do nothing;

-- ▶ STEP 2 · Nothing else to change below.
begin;

drop view if exists public.machine_value_12m;
drop view if exists public.wait_stats;
drop view if exists public.scan_counts;
drop view if exists public.machine_scores;
drop view if exists public.suggestion_scores;
drop table if exists public.waits, public.planned_machines, public.machine_layout, public.scans, public.ratings, public.votes, public.suggestions, public.reports, public.machines, public.rooms cascade;

-- Is the signed-in user on the staff list?
create or replace function public.is_admin() returns boolean
language sql stable security invoker set search_path = public as $$
  select exists (select 1 from public.admins a where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
grant select on public.admins to authenticated;
drop policy if exists "admins: see own row" on public.admins;
create policy "admins: see own row" on public.admins for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

create table public.rooms (
  id text primary key,
  name text not null,
  area_m2 numeric, free_m2 numeric, floor_load numeric, power_free numeric, ceiling_m numeric,
  notes text not null default ''
);

create table public.machines (
  id text primary key check (id ~ '^[a-z0-9-]{2,24}$'),
  name text not null check (char_length(name) between 2 and 60),
  category text not null default 'strength' check (category in ('strength', 'free', 'cardio')),
  room_id text references public.rooms(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  machine_id text not null references public.machines(id) on delete cascade,
  type text not null check (type in ('broken', 'part', 'dirty', 'other')),
  message text check (char_length(message) <= 280),
  status text not null default 'open' check (status in ('open', 'progress', 'resolved')),
  cost_chf numeric(10,2) check (cost_chf >= 0),
  staff_note text check (char_length(staff_note) <= 280),
  device_id text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index reports_created_idx on public.reports (created_at desc);

create table public.suggestions (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 80),
  details text check (char_length(details) <= 280),
  kind text not null default 'equipment' check (kind in ('equipment', 'improvement')),
  status text not null default 'open' check (status in ('open', 'planned', 'done', 'not_possible')),
  published boolean not null default false, -- true = on the board: members see it and vote; false = only staff see it
  reply text check (char_length(reply) <= 280),
  device_id text,
  created_at timestamptz not null default now(),
  answered_at timestamptz
);

create table public.votes (
  suggestion_id uuid not null references public.suggestions(id) on delete cascade,
  device_id text not null,
  value smallint not null check (value in (-1, 1)),
  created_at timestamptz not null default now(),
  primary key (suggestion_id, device_id)
);

create table public.ratings (
  machine_id text not null references public.machines(id) on delete cascade,
  device_id text not null,
  value smallint not null check (value in (-1, 1)),
  created_at timestamptz not null default now(),
  primary key (machine_id, device_id)
);
create index ratings_created_idx on public.ratings (created_at desc);

create table public.scans (
  id bigint generated always as identity primary key,
  machine_id text not null references public.machines(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index scans_machine_idx on public.scans (machine_id, created_at);

-- Floor plan: where each machine stands in its room (metres from the top-left corner), staff only
create table public.machine_layout (
  machine_id text primary key references public.machines(id) on delete cascade,
  x real not null,
  y real not null,
  rot smallint not null default 0 check (rot in (0, 90)),
  updated_at timestamptz not null default now()
);

-- Floor plan projects: machines staff are thinking of adding, to see whether they fit (staff only)
create table public.planned_machines (
  id uuid primary key default gen_random_uuid(),
  room_id text not null references public.rooms(id) on delete cascade,
  kind text not null check (char_length(kind) between 1 and 24),
  name text not null check (char_length(name) between 1 and 60),
  x real not null,
  y real not null,
  rot smallint not null default 0 check (rot in (0, 90)),
  created_at timestamptz not null default now()
);
create index planned_machines_room_idx on public.planned_machines (room_id);

-- Small totals for the app (votes per idea, likes per machine, scans per machine)
create view public.suggestion_scores with (security_invoker = on) as
  select suggestion_id, count(*) filter (where value = 1) as up, count(*) filter (where value = -1) as down
  from public.votes group by suggestion_id;
create view public.machine_scores with (security_invoker = on) as
  select machine_id, count(*) filter (where value = 1) as likes, count(*) filter (where value = -1) as dislikes
  from public.ratings group by machine_id;
create view public.scan_counts with (security_invoker = on) as
  select machine_id, count(*) as scans_30d
  from public.scans where created_at > now() - interval '30 days' group by machine_id;

-- Security rules: members are anonymous; only staff (admins table) can change statuses and costs.
alter table public.rooms enable row level security;
alter table public.machines enable row level security;
alter table public.reports enable row level security;
alter table public.suggestions enable row level security;
alter table public.votes enable row level security;
alter table public.ratings enable row level security;
alter table public.scans enable row level security;
alter table public.machine_layout enable row level security;
alter table public.planned_machines enable row level security;

create policy "rooms: read" on public.rooms for select using (true);
create policy "rooms: staff" on public.rooms for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "machines: read" on public.machines for select using (true);
create policy "machines: staff" on public.machines for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "reports: read" on public.reports for select using (true);
create policy "reports: file" on public.reports for insert to anon, authenticated
  with check (status = 'open' and cost_chf is null and staff_note is null and resolved_at is null);
create policy "reports: staff update" on public.reports for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "reports: staff delete" on public.reports for delete to authenticated using (public.is_admin());
${IDEAS}
create policy "ideas: staff update" on public.suggestions for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "ideas: staff delete" on public.suggestions for delete to authenticated using (public.is_admin());
create policy "ratings: one per phone" on public.ratings for all to anon, authenticated using (true) with check (true);
create policy "scans: read" on public.scans for select using (true);
create policy "scans: add" on public.scans for insert to anon, authenticated with check (true);
create policy "layout: staff" on public.machine_layout for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "planned: staff" on public.planned_machines for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.rooms, public.machines, public.reports, public.suggestions, public.votes, public.ratings, public.scans,
  public.suggestion_scores, public.machine_scores, public.scan_counts to anon, authenticated;
grant insert, update, delete on public.rooms, public.machines, public.reports, public.suggestions, public.votes, public.ratings, public.scans to anon, authenticated;
revoke all on public.machine_layout, public.planned_machines from anon;
grant select, insert, update, delete on public.machine_layout, public.planned_machines to authenticated;

${WAITS}

-- Live dashboard: send table changes to the app (Supabase Realtime)
do $$
declare t text;
begin
  foreach t in array array['reports', 'suggestions', 'votes', 'ratings', 'scans', 'machines', 'rooms'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when others then raise notice 'Realtime not enabled for %: %', t, sqlerrm;
    end;
  end loop;
end $$;
`;

function build(lang) {
  const L = (o) => (o && typeof o === 'object' ? o[lang] : o || null);
  const out = [HEADER, `-- ---------------------------------------------------------------------
-- Sample data (fictional gym, ${lang === 'fr' ? 'French' : 'English'} texts)
-- ---------------------------------------------------------------------`];

  out.push('insert into public.rooms (id, name, area_m2, free_m2, floor_load, power_free, ceiling_m, notes) values\n' +
    S.rooms.map((r) => `  (${q(r.id)}, ${q(L(r.name))}, ${r.area_m2}, ${r.free_m2}, ${r.floor_load}, ${r.power_free}, ${r.ceiling_m}, ${q(L(r.notes))})`).join(',\n') + ';');

  out.push('insert into public.machines (id, name, category, room_id) values\n' +
    S.machines.map(([id, name, cat, room]) => `  (${q(id)}, ${q(L(name))}, ${q(cat)}, ${q(room)})`).join(',\n') + ';');

  const reps = [];
  for (const [m, type, status, min, msg, note] of S.openReports) {
    reps.push(`  (${q(m)}, ${q(type)}, ${q(L(msg))}, ${q(status)}, null, ${q(L(note))}, 'seed', ${ago(min)}, null)`);
  }
  for (const [m, type, days, fixH, cost, msg] of S.fixedReports.concat(S.quickFixes())) {
    const created = days * 1440;
    reps.push(`  (${q(m)}, ${q(type)}, ${q(L(msg))}, 'resolved', ${cost}, null, 'seed', ${ago(created)}, ${ago(Math.max(1, created - fixH * 60))})`);
  }
  out.push('insert into public.reports (machine_id, type, message, status, cost_chf, staff_note, device_id, created_at, resolved_at) values\n' + reps.join(',\n') + ';');

  const sugs = [], votes = [];
  S.suggestions.forEach(([kind, title, details, up, down, status, reply, days, priv], i) => {
    const id = S.sugId(i), age = days * 1440;
    sugs.push(`  (${q(id)}, ${q(L(title))}, ${q(L(details))}, ${q(kind)}, ${q(status)}, ${priv ? 'false' : 'true'}, ${q(L(reply))}, 'seed', ${ago(age)}, ${reply ? ago(age * 0.4) : 'null'})`);
    votes.push(`insert into public.votes (suggestion_id, device_id, value, created_at)
  select ${q(id)}::uuid, 'seed-${i}-' || g, case when g <= ${up} then 1 else -1 end, now() - random() * interval '${Math.max(1, Math.round(age))} minutes'
  from generate_series(1, ${up + down}) g;`);
  });
  out.push('insert into public.suggestions (id, title, details, kind, status, published, reply, device_id, created_at, answered_at) values\n' + sugs.join(',\n') + ';');
  out.push(votes.join('\n'));

  const rat = [], scans = [];
  for (const [id, , , , likes, dislikes, n] of S.machines) {
    rat.push(`insert into public.ratings (machine_id, device_id, value, created_at)
  select ${q(id)}, 'seed-${id}-' || g, case when g <= ${likes} then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, ${likes + dislikes}) g;`);
    scans.push(`insert into public.scans (machine_id, created_at) select ${q(id)}, now() - random() * interval '30 days' from generate_series(1, ${n});`);
  }
  out.push(rat.join('\n'));
  out.push(scans.join('\n'));
  const day = "date_trunc('day', now() at time zone 'Europe/Zurich')";
  out.push('insert into public.waits (machine_id, device_id, created_at) values\n' + S.sampleWaits().map(([m, d, h, min], i) =>
    `  (${q(m)}, 'seed-w-${i}', (${day} - interval '${d} days' + interval '${h * 60 + min} minutes') at time zone 'Europe/Zurich')`).join(',\n') + ';');
  out.push('commit;\n\n-- Done. Next: Authentication → Users → Add user (the e-mail from STEP 1), then paste your URL and key into config.js.');
  return out.join('\n\n') + '\n';
}

fs.writeFileSync(path.join(__dirname, '..', 'supabase', 'add_waits.sql'), `-- =====================================================================
-- RackScan · add the "I had to wait" button to an EXISTING Supabase project
--
-- How to use: Supabase → SQL Editor → New query → paste this whole file → Run.
-- It keeps all your data. Safe to run more than once.
-- (New projects don't need it: setup_fr.sql / setup_en.sql already include it.)
-- =====================================================================

begin;

${WAITS}

commit;
`);
console.log('wrote supabase/add_waits.sql');

fs.writeFileSync(path.join(__dirname, '..', 'supabase', 'add_ideas_board.sql'), `-- =====================================================================
-- RackScan · ideas board on an EXISTING Supabase project:
-- staff put ideas to a vote; a member's own idea reaches only the staff.
--
-- How to use: Supabase → SQL Editor → New query → paste this whole file → Run.
-- It keeps all your data: ideas already posted stay on the board. Safe to run more than once.
-- (New projects don't need it: setup_fr.sql / setup_en.sql already include it.)
-- =====================================================================

begin;

do $$
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'suggestions' and column_name = 'published') then
    alter table public.suggestions add column published boolean not null default false;
    update public.suggestions set published = true; -- ideas already posted stay on the board
  end if;
end $$;

${IDEAS}

commit;
`);
console.log('wrote supabase/add_ideas_board.sql');

for (const lang of ['fr', 'en']) {
  const file = path.join(__dirname, '..', 'supabase', `setup_${lang}.sql`);
  fs.writeFileSync(file, build(lang));
  console.log('wrote', path.relative(process.cwd(), file));
}
