-- The 24K Getaway. Run once in the Supabase SQL editor, after schema.sql.
-- Makes the private place the album's photos are kept: JPEGs only, 10 MB at most.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('album', 'album', false, 10485760, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
