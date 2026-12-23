-- VAMP Network: accounts, gems, shop, coffins, follows, comments, reactions, gifts, messages, groups.
-- NOT RUN YET. Needs sign-in switched on first (everything hangs off auth.uid()).
-- The rule for gems: no browser can write them. They only move inside the functions below, and every move is a row in gem_ledger.
-- Coffins are only given by quests and ranks. There is no way to buy one, and no way to turn gems into money.

create table members (
  id uuid primary key references auth.users(id) on delete cascade,
  profile_id uuid unique references profiles(id) on delete set null, -- set by an admin when they verify a page
  name text not null check (length(trim(name)) between 1 and 24),
  role text not null default 'fan' check (role in ('artist','producer','both','fan')),
  want text[] not null default '{}' check (cardinality(want) <= 6),
  city text check (length(city) <= 40),
  open_to_work boolean not null default false,
  dm_from text not null default 'all' check (dm_from in ('all','follow')),
  show_badges text[] not null default '{}' check (cardinality(show_badges) <= 3),
  worn jsonb not null default '{}',
  gems int not null default 0 check (gems >= 0),
  xp int not null default 0 check (xp >= 0),
  created_at timestamptz not null default now()
);
create table gem_ledger (id bigint generated always as identity primary key, member uuid not null references members(id) on delete cascade, delta int not null, why text not null, ref text, created_at timestamptz not null default now());
create table shop_items (id text primary key, kind text not null, rarity text not null, cost int not null check (cost > 0), again boolean not null default false, enabled boolean not null default true);
create table shop_coffins (tier text primary key, gem_min int not null, gem_max int not null, item_chance int not null check (item_chance between 0 and 100), odds jsonb not null);
create table member_quests (id text primary key, per text not null check (per in ('day','week')), ev text not null, goal int not null, gems int not null, xp int not null, drop_tier text references shop_coffins(tier));
create table inventory (member uuid references members(id) on delete cascade, item text references shop_items(id), got_at timestamptz not null default now(), primary key (member, item));
create table coffins (id uuid primary key default gen_random_uuid(), member uuid not null references members(id) on delete cascade, tier text not null references shop_coffins(tier), opened_at timestamptz, got jsonb);
create table quest_done (member uuid references members(id) on delete cascade, quest text references member_quests(id), period date not null, created_at timestamptz not null default now(), primary key (member, quest, period));
create table member_badges (member uuid references members(id) on delete cascade, badge text not null, created_at timestamptz not null default now(), primary key (member, badge));
create table song_votes (member uuid references members(id) on delete cascade, upload_id uuid references uploads(id) on delete cascade, day date not null, primary key (member, upload_id, day));
create table follows (member uuid references members(id) on delete cascade, profile_id uuid references profiles(id) on delete cascade, created_at timestamptz not null default now(), primary key (member, profile_id));
create table reactions (member uuid references members(id) on delete cascade, target text not null check (target ~ '^[up]:[0-9a-f-]{36}$'), kind text not null check (kind in ('fire','heart','spark','note','ex')), created_at timestamptz not null default now(), primary key (member, target));
create table comments (id uuid primary key default gen_random_uuid(), member uuid not null references members(id) on delete cascade, target text not null check (target ~ '^[up]:[0-9a-f-]{36}$'), at_seconds real check (at_seconds between 0 and 7200), body text not null check (length(trim(body)) between 1 and 180), hidden boolean not null default false, created_at timestamptz not null default now());
create table gifts (id uuid primary key default gen_random_uuid(), member uuid references members(id) on delete set null, profile_id uuid not null references profiles(id) on delete cascade, upload_id uuid references uploads(id) on delete set null, kind text not null check (kind in ('gems','cash')), amount int not null check (amount > 0), body text check (length(body) <= 60), created_at timestamptz not null default now()); -- cash rows are only written by the payment webhook (service role), amount in cents
create table threads (id uuid primary key default gen_random_uuid(), a uuid not null references members(id) on delete cascade, b uuid not null references members(id) on delete cascade, a_read timestamptz not null default now(), b_read timestamptz not null default now(), last_at timestamptz not null default now(), check (a < b), unique (a, b));
create table messages (id uuid primary key default gen_random_uuid(), thread uuid not null references threads(id) on delete cascade, sender uuid not null references members(id) on delete cascade, kind text not null default 'text' check (kind in ('text','emote','work')), body text not null check (length(trim(body)) between 1 and 500), answer text check (answer in ('yes','no')), created_at timestamptz not null default now());
create table blocks (member uuid references members(id) on delete cascade, blocked uuid references members(id) on delete cascade, created_at timestamptz not null default now(), primary key (member, blocked), check (member <> blocked));
create table rooms (id text primary key, kind text not null check (kind in ('text','voice')), name text not null, about text, max_people int, sort_order int not null default 100);
create table room_messages (id uuid primary key default gen_random_uuid(), room text not null references rooms(id) on delete cascade, member uuid not null references members(id) on delete cascade, kind text not null default 'text' check (kind in ('text','emote')), body text not null check (length(trim(body)) between 1 and 400), hidden boolean not null default false, created_at timestamptz not null default now());
create table lfg (id uuid primary key default gen_random_uuid(), member uuid not null references members(id) on delete cascade, title text not null check (length(trim(title)) between 1 and 50), body text check (length(body) <= 240), tag text not null check (tag in ('song','mission','studio','hang')), need int not null check (need between 2 and 5), created_at timestamptz not null default now());
create table lfg_people (post uuid references lfg(id) on delete cascade, member uuid references members(id) on delete cascade, primary key (post, member));
create table reports (id uuid primary key default gen_random_uuid(), member uuid not null references members(id) on delete cascade, target text not null check (length(target) <= 80), why text not null check (length(why) <= 500), created_at timestamptz not null default now());
alter table missions add column if not exists winner_profile_id uuid references profiles(id) on delete set null;

create index on gem_ledger (member, created_at desc); create index on coffins (member) where opened_at is null; create index on comments (target, created_at); create index on comments (member, created_at); create index on gifts (upload_id); create index on gifts (profile_id); create index on gifts (member);
create index on messages (thread, created_at); create index on messages (sender, created_at); create index on threads (b); create index on room_messages (room, created_at desc); create index on room_messages (member, created_at); create index on reactions (target); create index on follows (profile_id); create index on lfg (member); create index on lfg_people (member); create index on song_votes (upload_id); create index on inventory (item); create index on blocks (blocked); create index on quest_done (quest); create index on coffins (tier); create index on reports (member); create index on member_quests (drop_tier); create index on missions (winner_profile_id);

insert into shop_items (id, kind, rarity, cost, again, enabled) values
  ('name-blood','name','common',60,false,true),
  ('name-neon','name','rare',140,false,true),
  ('name-gold','name','cursed',320,false,true),
  ('frame-pixel','frame','common',50,false,true),
  ('frame-barb','frame','rare',150,false,true),
  ('frame-wings','frame','cursed',300,false,true),
  ('frame-halo','frame','royal',700,false,true),
  ('color-cherry','color','common',60,false,true),
  ('color-causeway','color','rare',130,false,true),
  ('color-toxic','color','rare',130,false,true),
  ('color-chrome','color','cursed',280,false,true),
  ('skin-king','skin','cursed',450,false,true),
  ('skin-rex','skin','rare',240,false,true),
  ('skin-girl','skin','rare',240,false,true),
  ('skin-dreads','skin','royal',900,false,true),
  ('emotes-night','emotes','rare',160,false,true),
  ('emotes-petty','emotes','cursed',260,false,true),
  ('chat-blood','chat','common',50,false,true),
  ('chat-night','chat','rare',120,false,true),
  ('tag-bite','tag','rare',180,false,true),
  ('tag-coffin','tag','cursed',260,false,true),
  ('beats-vol1','beats','rare',300,false,false),
  ('beats-drums','beats','common',120,false,false),
  ('feat-shout','feature','common',40,true,true),
  ('feat-feed','feature','cursed',350,true,true);
insert into shop_coffins values
  ('pine',10,25,20,'{"common": 85, "rare": 15}'),
  ('blood',25,60,45,'{"common": 60, "rare": 34, "cursed": 6}'),
  ('night',60,120,80,'{"common": 25, "rare": 50, "cursed": 22, "royal": 3}'),
  ('king',150,300,100,'{"rare": 45, "cursed": 42, "royal": 13}');
insert into member_quests values
  ('d-vote','day','vote',3,10,15,null),
  ('d-comment','day','comment',2,12,20,null),
  ('d-react','day','react',3,8,10,null),
  ('d-crew','day','crew',1,5,10,null),
  ('w-follow','week','follow',3,25,40,'pine'),
  ('w-group','week','group',5,25,40,'pine'),
  ('w-days','week','days',4,50,80,'blood');
insert into rooms (id, kind, name, about, max_people, sort_order) values ('lobby','text','lobby','Say hi. Argue about snares.',null,10),('feedback','text','feedback','Post a link, get honest ears. Give one before you ask for one.',null,20),('open-verse','text','open-verse','Everything about the mission that''s running.',null,30),('booth','voice','the booth',null,4,40),('couch','voice','the couch',null,8,50),('3am','voice','3 AM room',null,3,60);

-- ---------- nobody gets anything until it's granted below ----------
do $$ declare t text; begin
  foreach t in array array['members','gem_ledger','shop_items','shop_coffins','member_quests','inventory','coffins','quest_done','member_badges','song_votes','follows','reactions','comments','gifts','threads','messages','blocks','rooms','room_messages','lfg','lfg_people','reports'] loop
    execute format('alter table public.%I enable row level security', t); execute format('revoke all on public.%I from anon, authenticated', t);
  end loop; end $$;

-- anybody can read
grant select on shop_items, shop_coffins, member_quests, rooms, lfg, lfg_people, member_badges, reactions to anon, authenticated;
grant select (id, member, target, at_seconds, body, created_at) on comments to anon, authenticated;
grant select on gifts to anon, authenticated;
grant select (id, room, member, kind, body, created_at) on room_messages to authenticated;
grant select (id, profile_id, name, role, city, open_to_work, show_badges, worn, xp, created_at) on members to anon, authenticated; -- gems, wants and message settings stay private
create policy "read" on shop_items for select using (true); create policy "read" on shop_coffins for select using (true); create policy "read" on member_quests for select using (true); create policy "read" on rooms for select using (true); create policy "read" on lfg for select using (true); create policy "read" on lfg_people for select using (true); create policy "read" on member_badges for select using (true); create policy "read" on reactions for select using (true); create policy "read" on gifts for select using (true); create policy "read" on members for select using (true);
create policy "read" on comments for select using (not hidden);
create policy "read" on room_messages for select to authenticated using (not hidden);

-- only you
grant select on gem_ledger, inventory, coffins, quest_done, song_votes, follows, blocks, threads, messages to authenticated;
create policy "mine" on gem_ledger for select to authenticated using (member = (select auth.uid())); create policy "mine" on inventory for select to authenticated using (member = (select auth.uid())); create policy "mine" on coffins for select to authenticated using (member = (select auth.uid())); create policy "mine" on quest_done for select to authenticated using (member = (select auth.uid())); create policy "mine" on song_votes for select to authenticated using (member = (select auth.uid()));
create policy "ours" on threads for select to authenticated using ((select auth.uid()) in (a, b));
create policy "ours" on messages for select to authenticated using (exists (select 1 from threads t where t.id = thread and (select auth.uid()) in (t.a, t.b)));

-- plain writes, your own rows only
grant update (name, role, want, city, open_to_work, dm_from) on members to authenticated;
create policy "my page" on members for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
grant insert (member, profile_id), delete on follows to authenticated; create policy "mine" on follows for all to authenticated using (member = (select auth.uid())) with check (member = (select auth.uid()));
grant insert (member, blocked), delete on blocks to authenticated; create policy "mine" on blocks for all to authenticated using (member = (select auth.uid())) with check (member = (select auth.uid()));
grant insert (member, target, kind), update (kind), delete on reactions to authenticated; create policy "add" on reactions for insert to authenticated with check (member = (select auth.uid())); create policy "change" on reactions for update to authenticated using (member = (select auth.uid())) with check (member = (select auth.uid())); create policy "take back" on reactions for delete to authenticated using (member = (select auth.uid()));
grant delete on comments, room_messages, lfg to authenticated; create policy "take back" on comments for delete to authenticated using (member = (select auth.uid())); create policy "take back" on room_messages for delete to authenticated using (member = (select auth.uid())); create policy "take back" on lfg for delete to authenticated using (member = (select auth.uid()));
grant insert (member, title, body, tag, need) on lfg to authenticated; create policy "add" on lfg for insert to authenticated with check (member = (select auth.uid()));
grant delete on lfg_people to authenticated; create policy "leave" on lfg_people for delete to authenticated using (member = (select auth.uid()));
grant insert (member, target, why) on reports to authenticated; create policy "add" on reports for insert to authenticated with check (member = (select auth.uid()));
create policy "admin" on reports for select to authenticated using (private.is_admin()); grant select on reports to authenticated;

-- ---------- the parts that move gems ----------
create function private.pay(p_member uuid, p_delta int, p_why text, p_ref text default null) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.members set gems = gems + p_delta where id = p_member and gems + p_delta >= 0; if not found then raise exception 'not enough gems'; end if;
  insert into public.gem_ledger (member, delta, why, ref) values (p_member, p_delta, p_why, p_ref);
end $$;
create function private.gain_xp(p_member uuid, p_xp int) returns void language plpgsql security definer set search_path = '' as $$
declare steps int[] := array[0,100,300,700,1400,2600,5000]; tiers text[] := array['','pine','blood','blood','night','night','king']; was int; now_ int; i int;
begin
  update public.members set xp = xp + p_xp where id = p_member returning xp into now_; was := now_ - p_xp;
  for i in 2..array_length(steps, 1) loop if was < steps[i] and now_ >= steps[i] and tiers[i] <> '' then insert into public.coffins (member, tier) values (p_member, tiers[i]); end if; end loop;
end $$;
create function private.me() returns uuid language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); begin if u is null or not exists (select 1 from public.members where id = u) then raise exception 'sign in first'; end if; return u; end $$;

-- the front desk: makes your row once, with the starter gems and a pine coffin
create function join_network(p_name text, p_role text, p_want text[], p_city text, p_work boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  insert into public.members (id, name, role, want, city, open_to_work) values (auth.uid(), trim(p_name), p_role, coalesce(p_want, '{}'), nullif(trim(p_city), ''), coalesce(p_work, false)) on conflict (id) do nothing;
  if not found then return; end if;
  perform private.pay(auth.uid(), 100, 'front desk'); insert into public.coffins (member, tier) values (auth.uid(), 'pine'); insert into public.member_badges values (auth.uid(), 'signed-in');
end $$;
create function my_wallet() returns table (gems int, xp int) language sql stable security definer set search_path = '' as $$ select m.gems, m.xp from public.members m where m.id = (select auth.uid()) $$;
create function buy_item(p_item text) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := private.me(); i public.shop_items;
begin
  select * into i from public.shop_items where id = p_item and enabled; if i.id is null then raise exception 'not for sale'; end if;
  if not i.again then insert into public.inventory (member, item) values (u, i.id) on conflict do nothing; if not found then raise exception 'already yours'; end if; end if;
  perform private.pay(u, -i.cost, 'bought', i.id);
end $$;
create function wear(p_kind text, p_item text) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := private.me();
begin
  if p_kind not in ('name','frame','color','skin','chat','tag') then raise exception 'nothing to wear'; end if;
  if p_item is not null and not exists (select 1 from public.inventory v join public.shop_items s on s.id = v.item where v.member = u and s.id = p_item and s.kind = p_kind) then raise exception 'not yours'; end if;
  update public.members set worn = case when p_item is null then worn - p_kind else worn || jsonb_build_object(p_kind, p_item) end where id = u;
end $$;
create function show_badges(p_badges text[]) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := private.me();
begin if cardinality(p_badges) > 3 or exists (select 1 from unnest(p_badges) b where not exists (select 1 from public.member_badges m where m.member = u and m.badge = b)) then raise exception 'not yours'; end if; update public.members set show_badges = p_badges where id = u; end $$;
create function open_coffin(p_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := private.me(); c public.shop_coffins; t text; g int; r text; n numeric; k text; v text; it public.shop_items; dup int := 0; out_ jsonb;
begin
  update public.coffins set opened_at = now() where id = p_id and member = u and opened_at is null returning tier into t; if t is null then raise exception 'no coffin'; end if;
  select * into c from public.shop_coffins where tier = t; g := c.gem_min + floor(random() * (c.gem_max - c.gem_min + 1))::int;
  if random() * 100 < c.item_chance then
    n := random() * 100; for k, v in select e.key, e.value from jsonb_each_text(c.odds) e order by e.key loop r := k; n := n - v::numeric; exit when n < 0; end loop;
    select * into it from public.shop_items where rarity = r and enabled and not again order by random() limit 1;
    if it.id is not null then insert into public.inventory (member, item) values (u, it.id) on conflict do nothing; if not found then dup := case r when 'common' then 10 when 'rare' then 25 when 'cursed' then 60 else 150 end; end if; end if;
  end if;
  perform private.pay(u, g + dup, 'coffin', p_id::text); out_ := jsonb_build_object('gems', g, 'item', it.id, 'double', dup); update public.coffins set got = out_ where id = p_id; return out_;
end $$;
create function give_gems(p_profile uuid, p_upload uuid, p_amount int, p_body text) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := private.me(); o uuid;
begin
  if p_amount is null or p_amount not between 1 and 1000 then raise exception 'pick an amount'; end if;
  select id into o from public.members where profile_id = p_profile; if o is null then raise exception 'they have not claimed this page yet'; end if; if o = u then raise exception 'that is you'; end if;
  if p_upload is not null and not exists (select 1 from public.uploads where id = p_upload and status = 'approved') then raise exception 'no such song'; end if;
  perform private.pay(u, -p_amount, 'gave', p_profile::text); perform private.pay(o, p_amount, 'gift', u::text);
  insert into public.gifts (member, profile_id, upload_id, kind, amount, body) values (u, p_profile, p_upload, 'gems', p_amount, nullif(trim(left(p_body, 60)), '')); insert into public.member_badges values (u, 'patron') on conflict do nothing;
end $$;
create function note_vote(p_upload uuid) returns void language sql security definer set search_path = '' as $$ insert into public.song_votes select private.me(), id, (now() at time zone 'America/New_York')::date from public.uploads where id = p_upload and status = 'approved' on conflict do nothing $$;
-- the server counts, the browser only asks
create function claim_quest(p_quest text) returns boolean language plpgsql security definer set search_path = '' as $$
declare u uuid := private.me(); q public.member_quests; today date := (now() at time zone 'America/New_York')::date; from_ date; since timestamptz; n int;
begin
  select * into q from public.member_quests where id = p_quest; if q.id is null then return false; end if;
  from_ := case q.per when 'day' then today else date_trunc('week', today)::date end; since := from_::timestamp at time zone 'America/New_York';
  n := case q.ev when 'vote' then (select count(distinct upload_id) from public.song_votes where member = u and day >= from_)
    when 'comment' then (select count(distinct target) from public.comments where member = u and created_at >= since)
    when 'react' then (select count(*) from public.reactions where member = u and created_at >= since)
    when 'follow' then (select count(*) from public.follows where member = u and created_at >= since)
    when 'group' then (select count(*) from public.room_messages where member = u and created_at >= since)
    when 'days' then (select count(distinct d.period) from public.quest_done d join public.member_quests m on m.id = d.quest where d.member = u and m.per = 'day' and d.period >= from_)
    when 'crew' then 1 else 0 end; -- talking to the crew happens in the browser, so it only ever pays once a day
  if n < q.goal then return false; end if;
  insert into public.quest_done (member, quest, period) values (u, q.id, from_) on conflict do nothing; if not found then return false; end if;
  perform private.pay(u, q.gems, 'quest', q.id); perform private.gain_xp(u, q.xp); if q.drop_tier is not null then insert into public.coffins (member, tier) values (u, q.drop_tier); end if; return true;
end $$;

-- ---------- talking, with limits so nobody can flood anybody ----------
create function private.calm(p_member uuid, p_table regclass, p_who text, p_max int) returns void language plpgsql security definer set search_path = '' as $$
declare n int; begin execute format('select count(*) from %s where %I = $1 and created_at > now() - interval ''1 minute''', p_table, p_who) into n using p_member; if n >= p_max then raise exception 'slow down a little'; end if; end $$;
create function add_comment(p_target text, p_body text, p_at real) returns uuid language plpgsql security definer set search_path = '' as $$
declare u uuid := private.me(); x uuid;
begin perform private.calm(u, 'public.comments', 'member', 8);
  if p_target like 'u:%' and not exists (select 1 from public.uploads where id = substr(p_target, 3)::uuid and status = 'approved') then raise exception 'no such song'; end if;
  insert into public.comments (member, target, body, at_seconds) values (u, p_target, trim(p_body), p_at) returning id into x; return x; end $$;
create function say_in_room(p_room text, p_kind text, p_body text) returns uuid language plpgsql security definer set search_path = '' as $$
declare u uuid := private.me(); x uuid;
begin perform private.calm(u, 'public.room_messages', 'member', 20); if not exists (select 1 from public.rooms where id = p_room and kind = 'text') then raise exception 'no such room'; end if;
  insert into public.room_messages (room, member, kind, body) values (p_room, u, p_kind, trim(p_body)) returning id into x; return x; end $$;
create function send_dm(p_to uuid, p_kind text, p_body text) returns uuid language plpgsql security definer set search_path = '' as $$
declare u uuid := private.me(); t uuid; x uuid; o public.members;
begin
  select * into o from public.members where id = p_to; if o.id is null or o.id = u then raise exception 'nobody there'; end if;
  if exists (select 1 from public.blocks where (member = p_to and blocked = u) or (member = u and blocked = p_to)) then raise exception 'you can''t message them'; end if;
  perform private.calm(u, 'public.messages', 'sender', 20);
  select id into t from public.threads where a = least(u, p_to) and b = greatest(u, p_to);
  if t is null then
    if o.dm_from = 'follow' and not exists (select 1 from public.follows f join public.members m on m.profile_id = f.profile_id where f.member = p_to and m.id = u) then raise exception 'they only take messages from people they follow'; end if;
    if (select count(*) from public.threads th where (th.a = u or th.b = u) and th.last_at > now() - interval '1 day' and (select m.sender from public.messages m where m.thread = th.id order by m.created_at limit 1) = u) >= 25 then raise exception 'that is a lot of new people for one day'; end if;
    insert into public.threads (a, b) values (least(u, p_to), greatest(u, p_to)) returning id into t; end if;
  if p_kind = 'work' and exists (select 1 from public.messages where thread = t and sender = u and kind = 'work' and created_at > now() - interval '1 day') then raise exception 'you already asked today'; end if;
  insert into public.messages (thread, sender, kind, body) values (t, u, p_kind, trim(p_body)) returning id into x;
  update public.threads set last_at = now(), a_read = case when a = u then now() else a_read end, b_read = case when b = u then now() else b_read end where id = t; return x;
end $$;
create function read_thread(p_thread uuid) returns void language sql security definer set search_path = '' as $$ update public.threads set a_read = case when a = auth.uid() then now() else a_read end, b_read = case when b = auth.uid() then now() else b_read end where id = p_thread and auth.uid() in (a, b) $$;
create function answer_work(p_message uuid, p_answer text) returns void language sql security definer set search_path = '' as $$ update public.messages m set answer = p_answer from public.threads t where m.id = p_message and m.kind = 'work' and m.answer is null and t.id = m.thread and auth.uid() in (t.a, t.b) and m.sender <> auth.uid() $$;
create function join_lfg(p_post uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := private.me(); l public.lfg; begin select * into l from public.lfg where id = p_post for update; if l.id is null or l.member = u then raise exception 'can''t join that'; end if; if (select count(*) + 1 from public.lfg_people where post = p_post) >= l.need then raise exception 'it is full'; end if; insert into public.lfg_people values (p_post, u) on conflict do nothing; end $$;

-- functions are open to everybody by default, so close them all and open them to signed-in people
do $$ declare f text; begin
  foreach f in array array['join_network(text,text,text[],text,boolean)','my_wallet()','buy_item(text)','wear(text,text)','show_badges(text[])','open_coffin(uuid)','give_gems(uuid,uuid,int,text)','note_vote(uuid)','claim_quest(text)','add_comment(text,text,real)','say_in_room(text,text,text)','send_dm(uuid,text,text)','read_thread(uuid)','answer_work(uuid,text)','join_lfg(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon', f); execute format('grant execute on function public.%s to authenticated', f); end loop;
  foreach f in array array['pay(uuid,int,text,text)','gain_xp(uuid,int)','me()','calm(uuid,regclass,text,int)'] loop execute format('revoke all on function private.%s from public, anon, authenticated', f); end loop;
end $$;
-- voice rooms need a voice service (sound can't go through the database). Live messages use Supabase Realtime: add messages, room_messages, comments and gifts to it when this goes on.
