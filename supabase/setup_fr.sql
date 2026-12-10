-- =====================================================================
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

drop view if exists public.scan_counts;
drop view if exists public.machine_scores;
drop view if exists public.suggestion_scores;
drop table if exists public.planned_machines, public.machine_layout, public.scans, public.ratings, public.votes, public.suggestions, public.reports, public.machines, public.rooms cascade;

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
create policy "ideas: read" on public.suggestions for select using (true);
create policy "ideas: post" on public.suggestions for insert to anon, authenticated
  with check (status = 'open' and reply is null and answered_at is null);
create policy "ideas: staff update" on public.suggestions for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "ideas: staff delete" on public.suggestions for delete to authenticated using (public.is_admin());
create policy "votes: one per phone" on public.votes for all to anon, authenticated using (true) with check (true);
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


-- ---------------------------------------------------------------------
-- Sample data (fictional gym, French texts)
-- ---------------------------------------------------------------------

insert into public.rooms (id, name, area_m2, free_m2, floor_load, power_free, ceiling_m, notes) values
  ('muscu', 'Salle muscu', 420, 0, 500, 2, 3.2, 'Plus aucune surface libre pour une plateforme. Mur est vitré : aucun ancrage mural possible.'),
  ('cardio', 'Espace cardio', 180, 14, 300, 1, 2.8, 'Chaque tapis de course demande son propre circuit 16 A : un seul circuit encore libre.'),
  ('fonctionnel', 'Salle fonctionnelle', 150, 22, 300, 4, 4.5, '1er étage : aucune machine de plus de 300 kg. Plafond haut : cordes et anneaux possibles.');

insert into public.machines (id, name, category, room_id) values
  ('lp-01', 'Presse à cuisses 45°', 'strength', 'muscu'),
  ('hs-01', 'Hack squat', 'strength', 'muscu'),
  ('le-01', 'Leg extension', 'strength', 'muscu'),
  ('lc-01', 'Leg curl assis', 'strength', 'muscu'),
  ('sr-01', 'Rack à squat 1', 'free', 'muscu'),
  ('sr-02', 'Rack à squat 2', 'free', 'muscu'),
  ('sm-01', 'Smith machine', 'strength', 'muscu'),
  ('bp-01', 'Banc de développé couché', 'free', 'muscu'),
  ('lpd-01', 'Tirage vertical', 'strength', 'muscu'),
  ('cc-01', 'Poulie vis-à-vis', 'strength', 'muscu'),
  ('pd-01', 'Pec deck', 'strength', 'muscu'),
  ('tm-01', 'Tapis de course 1', 'cardio', 'cardio'),
  ('tm-02', 'Tapis de course 2', 'cardio', 'cardio'),
  ('tm-03', 'Tapis de course 3', 'cardio', 'cardio'),
  ('el-01', 'Vélo elliptique', 'cardio', 'cardio'),
  ('ab-01', 'Air bike', 'cardio', 'cardio'),
  ('ro-01', 'Rameur', 'cardio', 'cardio'),
  ('rig-01', 'Cage de traction', 'free', 'fonctionnel'),
  ('ski-01', 'Ski erg', 'cardio', 'fonctionnel'),
  ('kb-01', 'Rack à kettlebells', 'free', 'fonctionnel');

insert into public.reports (machine_id, type, message, status, cost_chf, staff_note, device_id, created_at, resolved_at) values
  ('tm-02', 'broken', 'Le tapis s’arrête tout seul après 2–3 minutes.', 'progress', null, 'Technicien appelé, passage jeudi.', 'seed', now() - interval '1560 minutes', null),
  ('tm-02', 'broken', 'Toujours en panne ce matin.', 'open', null, null, 'seed', now() - interval '180 minutes', null),
  ('cc-01', 'part', 'Le câble gauche est effiloché près de la poulie.', 'open', null, null, 'seed', now() - interval '300 minutes', null),
  ('ro-01', 'other', 'Le siège accroche sur le rail.', 'open', null, null, 'seed', now() - interval '4440 minutes', null),
  ('bp-01', 'part', 'Il manque une goupille de sécurité.', 'open', null, null, 'seed', now() - interval '40 minutes', null),
  ('tm-02', 'broken', 'Bruit de moteur, puis arrêt complet.', 'resolved', 380, null, 'seed', now() - interval '247680 minutes', now() - interval '241920 minutes'),
  ('cc-01', 'part', 'Câble droit effiloché.', 'resolved', 120, null, 'seed', now() - interval '230400 minutes', now() - interval '229200 minutes'),
  ('el-01', 'broken', null, 'resolved', 310, null, 'seed', now() - interval '216000 minutes', now() - interval '207600 minutes'),
  ('lp-01', 'part', 'Le coussin du dossier est déchiré.', 'resolved', 220, null, 'seed', now() - interval '201600 minutes', now() - interval '198480 minutes'),
  ('tm-02', 'broken', 'Ne démarre plus.', 'resolved', 420, null, 'seed', now() - interval '188640 minutes', now() - interval '181440 minutes'),
  ('lpd-01', 'part', 'Le câble grince, à changer.', 'resolved', 75, null, 'seed', now() - interval '187200 minutes', now() - interval '185400 minutes'),
  ('ro-01', 'part', 'La poignée se décolle.', 'resolved', 60, null, 'seed', now() - interval '172800 minutes', now() - interval '171360 minutes'),
  ('sm-01', 'broken', 'Le chariot se bloque à mi-course.', 'resolved', 260, null, 'seed', now() - interval '165600 minutes', now() - interval '161400 minutes'),
  ('cc-01', 'part', null, 'resolved', 95, null, 'seed', now() - interval '149760 minutes', now() - interval '148200 minutes'),
  ('hs-01', 'other', 'La goupille de réglage est dure à tirer.', 'resolved', 0, null, 'seed', now() - interval '145440 minutes', now() - interval '145140 minutes'),
  ('ab-01', 'other', 'Grince à chaque tour.', 'resolved', 45, null, 'seed', now() - interval '138240 minutes', now() - interval '136920 minutes'),
  ('tm-02', 'part', 'Bouton d’arrêt d’urgence cassé.', 'resolved', 150, null, 'seed', now() - interval '126720 minutes', now() - interval '123840 minutes'),
  ('tm-01', 'dirty', null, 'resolved', 0, null, 'seed', now() - interval '118080 minutes', now() - interval '117960 minutes'),
  ('lc-01', 'part', null, 'resolved', 55, null, 'seed', now() - interval '110880 minutes', now() - interval '109320 minutes'),
  ('lp-01', 'other', null, 'resolved', 0, null, 'seed', now() - interval '100800 minutes', now() - interval '100620 minutes'),
  ('tm-03', 'broken', 'Le tapis glisse en côte.', 'resolved', 240, null, 'seed', now() - interval '92160 minutes', now() - interval '89160 minutes'),
  ('cc-01', 'part', 'Encore un câble effiloché.', 'resolved', 110, null, 'seed', now() - interval '87840 minutes', now() - interval '86760 minutes'),
  ('pd-01', 'broken', null, 'resolved', 180, null, 'seed', now() - interval '83520 minutes', now() - interval '78120 minutes'),
  ('el-01', 'broken', 'Écran noir.', 'resolved', 290, null, 'seed', now() - interval '79200 minutes', now() - interval '69600 minutes'),
  ('tm-02', 'broken', 'S’arrête au bout de 5 minutes.', 'resolved', 360, null, 'seed', now() - interval '67680 minutes', now() - interval '63360 minutes'),
  ('bp-01', 'part', null, 'resolved', 30, null, 'seed', now() - interval '63360 minutes', now() - interval '63000 minutes'),
  ('tm-01', 'part', null, 'resolved', 85, null, 'seed', now() - interval '51840 minutes', now() - interval '50160 minutes'),
  ('ski-01', 'other', null, 'resolved', 0, null, 'seed', now() - interval '47520 minutes', now() - interval '47280 minutes'),
  ('sr-02', 'part', 'J-hook abîmé.', 'resolved', 40, null, 'seed', now() - interval '41760 minutes', now() - interval '41280 minutes'),
  ('cc-01', 'part', 'Câble détendu.', 'resolved', 0, null, 'seed', now() - interval '33120 minutes', now() - interval '32880 minutes'),
  ('tm-02', 'part', 'La courroie patine.', 'resolved', 140, null, 'seed', now() - interval '27360 minutes', now() - interval '25560 minutes'),
  ('kb-01', 'dirty', null, 'resolved', 0, null, 'seed', now() - interval '18720 minutes', now() - interval '18660 minutes'),
  ('rig-01', 'other', null, 'resolved', 0, null, 'seed', now() - interval '12960 minutes', now() - interval '12840 minutes'),
  ('sr-01', 'dirty', 'De la magnésie partout au sol.', 'resolved', 0, null, 'seed', now() - interval '8640 minutes', now() - interval '8580 minutes'),
  ('le-01', 'part', null, 'resolved', 35, null, 'seed', now() - interval '4320 minutes', now() - interval '3120 minutes'),
  ('pd-01', 'dirty', null, 'resolved', 0, null, 'seed', now() - interval '103536 minutes', now() - interval '103206 minutes'),
  ('sr-01', 'other', null, 'resolved', 0, null, 'seed', now() - interval '35136 minutes', now() - interval '34824 minutes'),
  ('ro-01', 'dirty', null, 'resolved', 0, null, 'seed', now() - interval '32400 minutes', now() - interval '31974 minutes'),
  ('tm-03', 'dirty', null, 'resolved', 0, null, 'seed', now() - interval '26208 minutes', now() - interval '25950 minutes'),
  ('tm-01', 'other', null, 'resolved', 0, null, 'seed', now() - interval '3312 minutes', now() - interval '3072 minutes'),
  ('ab-01', 'dirty', null, 'resolved', 0, null, 'seed', now() - interval '72864 minutes', now() - interval '72822 minutes'),
  ('sr-01', 'dirty', null, 'resolved', 0, null, 'seed', now() - interval '24768 minutes', now() - interval '24384 minutes'),
  ('cc-01', 'dirty', null, 'resolved', 0, null, 'seed', now() - interval '23328 minutes', now() - interval '22920 minutes'),
  ('lpd-01', 'part', null, 'resolved', 20, null, 'seed', now() - interval '56016 minutes', now() - interval '55968 minutes'),
  ('lp-01', 'other', null, 'resolved', 0, null, 'seed', now() - interval '73296 minutes', now() - interval '73158 minutes'),
  ('tm-01', 'dirty', null, 'resolved', 0, null, 'seed', now() - interval '38736 minutes', now() - interval '38376 minutes'),
  ('ro-01', 'other', null, 'resolved', 0, null, 'seed', now() - interval '26928 minutes', now() - interval '26772 minutes'),
  ('sr-02', 'dirty', null, 'resolved', 0, null, 'seed', now() - interval '80784 minutes', now() - interval '80448 minutes'),
  ('tm-02', 'part', null, 'resolved', 10, null, 'seed', now() - interval '114336 minutes', now() - interval '114114 minutes'),
  ('rig-01', 'dirty', null, 'resolved', 0, null, 'seed', now() - interval '15984 minutes', now() - interval '15948 minutes'),
  ('sr-02', 'dirty', null, 'resolved', 0, null, 'seed', now() - interval '75168 minutes', now() - interval '74736 minutes'),
  ('hs-01', 'other', null, 'resolved', 0, null, 'seed', now() - interval '113328 minutes', now() - interval '113172 minutes'),
  ('tm-02', 'dirty', null, 'resolved', 0, null, 'seed', now() - interval '64368 minutes', now() - interval '63966 minutes'),
  ('le-01', 'part', null, 'resolved', 25, null, 'seed', now() - interval '111024 minutes', now() - interval '110796 minutes'),
  ('cc-01', 'dirty', null, 'resolved', 0, null, 'seed', now() - interval '73296 minutes', now() - interval '73122 minutes'),
  ('tm-02', 'dirty', null, 'resolved', 0, null, 'seed', now() - interval '56016 minutes', now() - interval '55608 minutes'),
  ('tm-02', 'part', null, 'resolved', 40, null, 'seed', now() - interval '53856 minutes', now() - interval '53580 minutes');

insert into public.suggestions (id, title, details, kind, status, reply, device_id, created_at, answered_at) values
  ('5a000000-0000-4000-8000-000000000001', 'Ceintures de force', 'Pour les gros squats et soulevés de terre.', 'equipment', 'planned', 'Commandées : 4 ceintures (S à XL), livraison mi-janvier.', 'seed', now() - interval '48960 minutes', now() - interval '19584 minutes'),
  ('5a000000-0000-4000-8000-000000000002', 'Un deuxième rack à squat', 'Il y a toujours la queue entre 17 h et 19 h.', 'equipment', 'not_possible', 'Pas de place dans la salle muscu (0 m² libre). On étudie une plateforme dans la salle fonctionnelle.', 'seed', now() - interval '38880 minutes', now() - interval '15552 minutes'),
  ('5a000000-0000-4000-8000-000000000003', 'Ouvrir plus tard le dimanche', 'Fermer à 18 h, c’est tôt.', 'improvement', 'open', null, 'seed', now() - interval '12960 minutes', null),
  ('5a000000-0000-4000-8000-000000000004', 'Haltères jusqu’à 50 kg', 'Le maximum est 40 kg, trop léger pour le développé incliné.', 'equipment', 'open', null, 'seed', now() - interval '17280 minutes', null),
  ('5a000000-0000-4000-8000-000000000005', 'Autoriser la magnésie', 'Au moins sur les racks.', 'improvement', 'open', null, 'seed', now() - interval '5760 minutes', null),
  ('5a000000-0000-4000-8000-000000000006', 'Machine à hip thrust', null, 'equipment', 'open', null, 'seed', now() - interval '8640 minutes', null),
  ('5a000000-0000-4000-8000-000000000007', 'Ventilation dans l’espace cardio', 'Il fait 28 °C le soir.', 'improvement', 'done', 'Deux ventilateurs muraux ont été installés.', 'seed', now() - interval '74880 minutes', now() - interval '29952 minutes'),
  ('5a000000-0000-4000-8000-000000000008', 'Bandes élastiques', null, 'equipment', 'done', 'Disponibles à côté de la cage de traction, salle fonctionnelle.', 'seed', now() - interval '59040 minutes', now() - interval '23616 minutes'),
  ('5a000000-0000-4000-8000-000000000009', 'Remplacer le vélo elliptique', 'Il est souvent en panne et personne ne l’utilise.', 'equipment', 'open', null, 'seed', now() - interval '2880 minutes', null),
  ('5a000000-0000-4000-8000-000000000010', 'Un miroir dans la salle fonctionnelle', null, 'improvement', 'open', null, 'seed', now() - interval '1440 minutes', null),
  ('5a000000-0000-4000-8000-000000000011', 'Plus de disques de 1,25 kg', null, 'equipment', 'open', null, 'seed', now() - interval '180 minutes', null);

insert into public.votes (suggestion_id, device_id, value, created_at)
  select '5a000000-0000-4000-8000-000000000001'::uuid, 'seed-0-' || g, case when g <= 47 then 1 else -1 end, now() - random() * interval '48960 minutes'
  from generate_series(1, 50) g;
insert into public.votes (suggestion_id, device_id, value, created_at)
  select '5a000000-0000-4000-8000-000000000002'::uuid, 'seed-1-' || g, case when g <= 38 then 1 else -1 end, now() - random() * interval '38880 minutes'
  from generate_series(1, 44) g;
insert into public.votes (suggestion_id, device_id, value, created_at)
  select '5a000000-0000-4000-8000-000000000003'::uuid, 'seed-2-' || g, case when g <= 33 then 1 else -1 end, now() - random() * interval '12960 minutes'
  from generate_series(1, 38) g;
insert into public.votes (suggestion_id, device_id, value, created_at)
  select '5a000000-0000-4000-8000-000000000004'::uuid, 'seed-3-' || g, case when g <= 29 then 1 else -1 end, now() - random() * interval '17280 minutes'
  from generate_series(1, 31) g;
insert into public.votes (suggestion_id, device_id, value, created_at)
  select '5a000000-0000-4000-8000-000000000005'::uuid, 'seed-4-' || g, case when g <= 24 then 1 else -1 end, now() - random() * interval '5760 minutes'
  from generate_series(1, 33) g;
insert into public.votes (suggestion_id, device_id, value, created_at)
  select '5a000000-0000-4000-8000-000000000006'::uuid, 'seed-5-' || g, case when g <= 21 then 1 else -1 end, now() - random() * interval '8640 minutes'
  from generate_series(1, 25) g;
insert into public.votes (suggestion_id, device_id, value, created_at)
  select '5a000000-0000-4000-8000-000000000007'::uuid, 'seed-6-' || g, case when g <= 19 then 1 else -1 end, now() - random() * interval '74880 minutes'
  from generate_series(1, 20) g;
insert into public.votes (suggestion_id, device_id, value, created_at)
  select '5a000000-0000-4000-8000-000000000008'::uuid, 'seed-7-' || g, case when g <= 12 then 1 else -1 end, now() - random() * interval '59040 minutes'
  from generate_series(1, 12) g;
insert into public.votes (suggestion_id, device_id, value, created_at)
  select '5a000000-0000-4000-8000-000000000009'::uuid, 'seed-8-' || g, case when g <= 8 then 1 else -1 end, now() - random() * interval '2880 minutes'
  from generate_series(1, 14) g;
insert into public.votes (suggestion_id, device_id, value, created_at)
  select '5a000000-0000-4000-8000-000000000010'::uuid, 'seed-9-' || g, case when g <= 6 then 1 else -1 end, now() - random() * interval '1440 minutes'
  from generate_series(1, 8) g;
insert into public.votes (suggestion_id, device_id, value, created_at)
  select '5a000000-0000-4000-8000-000000000011'::uuid, 'seed-10-' || g, case when g <= 3 then 1 else -1 end, now() - random() * interval '180 minutes'
  from generate_series(1, 3) g;

insert into public.ratings (machine_id, device_id, value, created_at)
  select 'lp-01', 'seed-lp-01-' || g, case when g <= 34 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 38) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'hs-01', 'seed-hs-01-' || g, case when g <= 22 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 27) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'le-01', 'seed-le-01-' || g, case when g <= 19 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 21) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'lc-01', 'seed-lc-01-' || g, case when g <= 17 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 20) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'sr-01', 'seed-sr-01-' || g, case when g <= 52 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 54) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'sr-02', 'seed-sr-02-' || g, case when g <= 47 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 50) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'sm-01', 'seed-sm-01-' || g, case when g <= 18 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 27) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'bp-01', 'seed-bp-01-' || g, case when g <= 39 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 41) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'lpd-01', 'seed-lpd-01-' || g, case when g <= 28 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 31) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'cc-01', 'seed-cc-01-' || g, case when g <= 41 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 44) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'pd-01', 'seed-pd-01-' || g, case when g <= 12 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 18) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'tm-01', 'seed-tm-01-' || g, case when g <= 26 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 30) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'tm-02', 'seed-tm-02-' || g, case when g <= 9 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 30) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'tm-03', 'seed-tm-03-' || g, case when g <= 24 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 29) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'el-01', 'seed-el-01-' || g, case when g <= 5 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 18) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'ab-01', 'seed-ab-01-' || g, case when g <= 14 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 20) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'ro-01', 'seed-ro-01-' || g, case when g <= 21 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 24) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'rig-01', 'seed-rig-01-' || g, case when g <= 30 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 31) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'ski-01', 'seed-ski-01-' || g, case when g <= 8 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 12) g;
insert into public.ratings (machine_id, device_id, value, created_at)
  select 'kb-01', 'seed-kb-01-' || g, case when g <= 16 then 1 else -1 end, now() - random() * interval '90 days'
  from generate_series(1, 17) g;

insert into public.scans (machine_id, created_at) select 'lp-01', now() - random() * interval '30 days' from generate_series(1, 132);
insert into public.scans (machine_id, created_at) select 'hs-01', now() - random() * interval '30 days' from generate_series(1, 64);
insert into public.scans (machine_id, created_at) select 'le-01', now() - random() * interval '30 days' from generate_series(1, 71);
insert into public.scans (machine_id, created_at) select 'lc-01', now() - random() * interval '30 days' from generate_series(1, 58);
insert into public.scans (machine_id, created_at) select 'sr-01', now() - random() * interval '30 days' from generate_series(1, 214);
insert into public.scans (machine_id, created_at) select 'sr-02', now() - random() * interval '30 days' from generate_series(1, 188);
insert into public.scans (machine_id, created_at) select 'sm-01', now() - random() * interval '30 days' from generate_series(1, 77);
insert into public.scans (machine_id, created_at) select 'bp-01', now() - random() * interval '30 days' from generate_series(1, 156);
insert into public.scans (machine_id, created_at) select 'lpd-01', now() - random() * interval '30 days' from generate_series(1, 97);
insert into public.scans (machine_id, created_at) select 'cc-01', now() - random() * interval '30 days' from generate_series(1, 121);
insert into public.scans (machine_id, created_at) select 'pd-01', now() - random() * interval '30 days' from generate_series(1, 39);
insert into public.scans (machine_id, created_at) select 'tm-01', now() - random() * interval '30 days' from generate_series(1, 148);
insert into public.scans (machine_id, created_at) select 'tm-02', now() - random() * interval '30 days' from generate_series(1, 91);
insert into public.scans (machine_id, created_at) select 'tm-03', now() - random() * interval '30 days' from generate_series(1, 139);
insert into public.scans (machine_id, created_at) select 'el-01', now() - random() * interval '30 days' from generate_series(1, 21);
insert into public.scans (machine_id, created_at) select 'ab-01', now() - random() * interval '30 days' from generate_series(1, 46);
insert into public.scans (machine_id, created_at) select 'ro-01', now() - random() * interval '30 days' from generate_series(1, 83);
insert into public.scans (machine_id, created_at) select 'rig-01', now() - random() * interval '30 days' from generate_series(1, 102);
insert into public.scans (machine_id, created_at) select 'ski-01', now() - random() * interval '30 days' from generate_series(1, 33);
insert into public.scans (machine_id, created_at) select 'kb-01', now() - random() * interval '30 days' from generate_series(1, 54);

commit;

-- Done. Next: Authentication → Users → Add user (the e-mail from STEP 1), then paste your URL and key into config.js.
