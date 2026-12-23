-- NOT RUN. Waiting on Javi's go, after 20261230_social.sql.
-- 1. a genre on every song, 2. one wave vote per person per part, 3. how the crew feels about each person, 4. studios.
-- Points, gems and prizes are only ever written by the server. People can read their own row and nothing else.

-- the site reads genre from uploads.extra, and the upload form builds itself from upload_types.fields, so this is all it takes
update public.upload_types set fields = '[{"key":"genre","label":"Genre (the staff goes by this)","type":"select","options":["trap","drill","rage","boom bap","r&b","soul","gospel","jazz","lo-fi","house","jersey club","reggaeton","afrobeats","rock","alt","pop","hyperpop"]}]'::jsonb || coalesce(fields, '[]'::jsonb)
  where slug in ('song', 'beat') and not coalesce(fields, '[]'::jsonb) @> '[{"key":"genre"}]'::jsonb;

create table if not exists public.wave_votes (
  upload_id uuid not null references public.uploads(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  part      smallint not null check (part between 0 and 23),
  side      smallint not null check (side in (-1, 1)), -- 1 LIGHT, -1 VAMP
  created_at timestamptz not null default now(),
  primary key (upload_id, user_id, part)               -- this line is the one vote per part rule
);
create index if not exists wave_votes_user on public.wave_votes(user_id);
alter table public.wave_votes enable row level security;
create policy "see your own votes" on public.wave_votes for select to authenticated using (user_id = (select auth.uid()));
create policy "vote as yourself"   on public.wave_votes for insert to authenticated with check (user_id = (select auth.uid()));
create policy "change your mind"   on public.wave_votes for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create or replace view public.wave_totals with (security_invoker = off) as
  select upload_id, part, count(*) filter (where side = 1) as light, count(*) filter (where side = -1) as vamp from public.wave_votes group by 1, 2;
grant select on public.wave_totals to anon, authenticated;

create table if not exists public.crew_bonds (
  user_id uuid not null references auth.users(id) on delete cascade,
  who     text not null check (who in ('rex','silver','dino','girl','king','fang','dreads','spirit','halo','vampy')),
  points  smallint not null default 0 check (points between 0 and 100),
  updated_at timestamptz not null default now(),
  primary key (user_id, who)
);
alter table public.crew_bonds enable row level security;
create policy "see where you stand" on public.crew_bonds for select to authenticated using (user_id = (select auth.uid()));

create table if not exists public.studios_own ( -- "rooms" is already the group chats
  user_id uuid primary key references auth.users(id) on delete cascade,
  layout  jsonb not null default '{}'::jsonb check (pg_column_size(layout) < 8000),
  look    jsonb not null default '{}'::jsonb check (pg_column_size(look) < 1000),
  big     boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.studios_own enable row level security;
create policy "anybody can look in"  on public.studios_own for select to anon, authenticated using (true);
create policy "decorate your own"    on public.studios_own for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke update on public.studios_own from authenticated;
grant update (layout, look, updated_at) on public.studios_own to authenticated; -- "big" is a prize, only the server sets it
