-- VAMP Network: quests, studio reward codes, and a "Beat by" credit on songs.
-- Run after 20261222_verified_and_claims.sql.
create table quests (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  role profile_role not null,
  title text not null,
  how text not null,
  metric text not null check (metric in ('songs','collabs','beats','beat_week','placed','win')),
  goal int not null check (goal between 1 and 30),
  reward text not null,
  reward_kind text not null default 'vamp' check (reward_kind in ('vamp','studio')),
  reward_live boolean not null default false,  -- turn on only once a studio has agreed in writing
  sort_order int not null default 0,
  enabled boolean not null default true
);
insert into quests (slug, role, title, how, metric, goal, reward, reward_kind, reward_live, sort_order) values
 ('first-bite','artist','First Bite','Post your first song.','songs',1,'Your song on the front of the feed','vamp',true,10),
 ('three-deep','artist','Three Deep','Get to 3 songs.','songs',3,'10% off a studio session','studio',false,20),
 ('blood-pact','artist','Blood Pact','Post 1 collab. Put the other artist in the Featuring box.','collabs',1,'15% off when you both book together','studio',false,30),
 ('five-alive','artist','Five Alive','Get to 5 songs. That''s an EP.','songs',5,'Book 2 hours, pay for 1','studio',false,40),
 ('first-cook','producer','First Cook','Post your first beat.','beats',1,'Your beat on the front of the feed','vamp',true,10),
 ('night-shift','producer','Night Shift','Post a beat on 5 different days in one week.','beat_week',5,'Beat of the week spot','vamp',true,20),
 ('ten-pack','producer','Ten Pack','Post on 10 different days.','beats',10,'In the running for the next mission''s beat','vamp',true,30),
 ('placement','producer','Placement','Get a VAMP artist to post a song on your beat and credit you.','placed',1,'Book 2 hours, pay for 1','studio',false,40),
 -- not on the quest list: used in admin to make a winner's card by hand
 ('mission-win','artist','Mission winner','Win a mission.','win',1,'Free studio time','studio',false,90);

-- one code per person per quest: this list is also the proof you show studios
create table reward_codes (
  id uuid primary key default gen_random_uuid(),
  quest_slug text not null references quests(slug),
  profile_id uuid not null references profiles(id) on delete cascade,
  code text not null unique,
  studio text,  -- which studio the card is for
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '60 days',
  used_at timestamptz
);
-- one card per person per quest. Winners can win again.
create unique index one_code_per_quest on reward_codes (quest_slug, profile_id) where quest_slug <> 'mission-win';

alter table quests enable row level security;
alter table reward_codes enable row level security;
create policy "public quests" on quests for select using (enabled);
create policy "admin quests" on quests for all using (private.is_admin()) with check (private.is_admin());
create policy "admin reward codes" on reward_codes for all using (private.is_admin()) with check (private.is_admin());
revoke all on quests, reward_codes from anon;
grant select on quests to anon;
grant select, insert, update, delete on quests, reward_codes, claims to authenticated;
grant all on quests, reward_codes, claims to service_role;

insert into folders (slug, name, section, sort_order) values ('quests', 'quests', 'MISSIONS', 95) on conflict (slug) do nothing;

update upload_types set fields = '[{"key":"featuring","label":"Featuring (collabs count for a quest)","type":"text"},{"key":"beat_by","label":"Beat by (producer''s Instagram)","type":"text"}]' where slug = 'song';
