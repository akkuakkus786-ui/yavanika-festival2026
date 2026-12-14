create extension if not exists pgcrypto;

-- Administrator profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'visitor'
    check (role in ('visitor', 'admin')),
  created_at timestamptz default now()
);

-- Festival events
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  description text,
  date text,
  icon text,
  sort_order integer default 0,
  published boolean default false,
  created_at timestamptz default now()
);

-- Announcements
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  published boolean default false,
  created_at timestamptz default now()
);

-- Results
create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  participant_name text,
  team_name text,
  position text,
  points numeric,
  published boolean default false,
  created_at timestamptz default now()
);

-- Gallery
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text,
  published boolean default false,
  created_at timestamptz default now()
);

-- Check whether the current user is an administrator
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.announcements enable row level security;
alter table public.results enable row level security;
alter table public.gallery_items enable row level security;

-- Profiles
create policy "Read own profile or admin"
on public.profiles
for select
using (id = auth.uid() or public.is_admin());

create policy "Admins manage profiles"
on public.profiles
for all
using (public.is_admin())
with check (public.is_admin());

-- Events
create policy "Read published events"
on public.events
for select
using (published = true or public.is_admin());

create policy "Admins manage events"
on public.events
for all
using (public.is_admin())
with check (public.is_admin());

-- Announcements
create policy "Read published announcements"
on public.announcements
for select
using (published = true or public.is_admin());

create policy "Admins manage announcements"
on public.announcements
for all
using (public.is_admin())
with check (public.is_admin());

-- Results
create policy "Read published results"
on public.results
for select
using (published = true or public.is_admin());

create policy "Admins manage results"
on public.results
for all
using (public.is_admin())
with check (public.is_admin());

-- Gallery
create policy "Read published gallery"
on public.gallery_items
for select
using (published = true or public.is_admin());

create policy "Admins manage gallery"
on public.gallery_items
for all
using (public.is_admin())
with check (public.is_admin());