-- VAMP Network: verified badge, profile claims, auto-linking uploads to verified profiles.
alter table profiles add column if not exists verified boolean not null default false,
                     add column if not exists verified_at timestamptz;

create table if not exists claims (
  id uuid primary key default gen_random_uuid(),
  ig_handle text not null,
  display_name text not null,
  role profile_role not null,
  city text,
  note text,
  code text not null,
  status item_status not null default 'pending',
  profile_id uuid references profiles(id) on delete set null,
  rate_key_hash text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists claims_status_idx on claims (status, created_at desc);
alter table claims enable row level security;
create policy "admin claims" on claims for all using (private.is_admin()) with check (private.is_admin());
revoke all on claims from anon;

create or replace function private.link_upload_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.profile_id is null and new.ig_handle is not null then
    select id into new.profile_id from profiles
     where verified and lower(ig_handle) = lower(new.ig_handle) limit 1;
  end if;
  return new;
end $$;
create trigger uploads_link_profile before insert on uploads for each row execute function private.link_upload_profile();
create trigger posts_link_profile before insert on posts for each row execute function private.link_upload_profile();

alter publication supabase_realtime add table claims;
