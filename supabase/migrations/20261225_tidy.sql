-- Speed: indexes behind the links between tables, so big lists stay quick. Changes no data. Safe to run twice.
create index if not exists announcements_folder_slug_idx on public.announcements (folder_slug);
create index if not exists folders_parent_id_idx on public.folders (parent_id);
create index if not exists missions_sponsor_profile_id_idx on public.missions (sponsor_profile_id);
create index if not exists posts_profile_id_idx on public.posts (profile_id);
create index if not exists posts_terms_version_idx on public.posts (terms_version);
create index if not exists uploads_terms_version_idx on public.uploads (terms_version);
create index if not exists uploads_type_slug_idx on public.uploads (type_slug);
