-- VAMP Network: waveform votes (LIGHT / VAMP, 24 sections per song).
-- Anyone can tap, so this is a vibe meter. It never decides who wins a competition.
create table waves (
  upload_id uuid primary key references uploads(id) on delete cascade,
  light int[] not null default array_fill(0, array[24]),
  vamp int[] not null default array_fill(0, array[24]),
  updated_at timestamptz not null default now()
);
create table private.wave_rate (k text, slot timestamptz, n int not null default 0, primary key (k, slot));
alter table waves enable row level security;
create policy "public waves" on waves for select using (true);
revoke all on waves from anon, authenticated;
grant select on waves to anon, authenticated;

-- adds one bundle of taps. Limits: 60 per section per bundle, 900 taps a minute per connection.
create function wave_tap(p_upload uuid, p_light int[], p_vamp int[]) returns void
language plpgsql security definer set search_path = '' as $$
declare h json := nullif(current_setting('request.headers', true), '')::json; key text; total int; used int; l int[]; v int[];
begin
  if array_length(p_light, 1) is distinct from 24 or array_length(p_vamp, 1) is distinct from 24
     or array_ndims(p_light) <> 1 or array_ndims(p_vamp) <> 1 then return; end if;
  if not exists (select 1 from public.uploads where id = p_upload and status = 'approved') then return; end if;
  select array_agg(least(greatest(coalesce(x, 0), 0), 60) order by i) into l from unnest(p_light) with ordinality t(x, i);
  select array_agg(least(greatest(coalesce(x, 0), 0), 60) order by i) into v from unnest(p_vamp) with ordinality t(x, i);
  select sum(x) into total from unnest(l || v) x;
  if total = 0 then return; end if;
  -- the connection is only kept as a hash that changes daily, and rows go away after 10 minutes
  key := md5(coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), '') || current_date::text);
  delete from private.wave_rate where slot < now() - interval '10 minutes';
  insert into private.wave_rate as r values (key, date_trunc('minute', now()), total)
    on conflict (k, slot) do update set n = r.n + excluded.n returning n into used;
  if used > 900 then return; end if;
  insert into public.waves as w (upload_id, light, vamp) values (p_upload, l, v)
    on conflict (upload_id) do update set updated_at = now(),
      light = (select array_agg(a + b order by i) from unnest(w.light, excluded.light) with ordinality t(a, b, i)),
      vamp = (select array_agg(a + b order by i) from unnest(w.vamp, excluded.vamp) with ordinality t(a, b, i));
end $$;
revoke all on function wave_tap(uuid, int[], int[]) from public;
grant execute on function wave_tap(uuid, int[], int[]) to anon, authenticated;
