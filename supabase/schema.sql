-- The 24K Getaway. Run once in the Supabase SQL editor.
-- A row is created when someone replies, not when they open the link.
create table if not exists public.guests (
  id          uuid primary key default gen_random_uuid(),
  no          integer generated always as identity,            -- struck on the bar when they reply
  token       text not null unique check (length(token) >= 12), -- kept in that phone's cookie, so they can change their reply
  name        text not null check (char_length(btrim(name)) between 1 and 24),
  reply       text not null check (reply in ('yes','no')),
  diet        text not null default '' check (char_length(diet) <= 200),
  song        text not null default '' check (char_length(song) <= 120),
  note        text not null default '' check (char_length(note) <= 400),
  replied_at  timestamptz not null default now(),
  created_at  timestamptz not null default now()
);

create table if not exists public.photos (
  id          uuid primary key default gen_random_uuid(),
  guest_id    uuid not null references public.guests(id) on delete cascade,
  path        text not null unique,
  width       integer not null,
  height      integer not null,
  hidden      boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists photos_created on public.photos (created_at desc) where not hidden;

-- Row level security on, with no policies: the browser can never read these tables.
-- Only the server, using the secret key, can.
alter table public.guests enable row level security;
alter table public.photos enable row level security;
