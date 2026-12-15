-- =====================================================================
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

drop policy if exists "ideas: read" on public.suggestions;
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
  with check (exists (select 1 from public.suggestions s where s.id = suggestion_id and s.published));

commit;
