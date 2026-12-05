
-- MalikUzairMk database setup. Run this entire file in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  email text,
  role text not null default 'user' check (role in ('user','admin')),
  is_blocked boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.links (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  url text not null,
  sort_order integer not null default 1,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, email)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'username',''), split_part(new.email,'@',1)),
    new.email
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.links enable row level security;


-- SECURITY DEFINER helpers avoid recursive RLS checks on the profiles table.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_blocked = false
  );
$$;

create or replace function public.is_active_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and is_blocked = false
  );
$$;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles
for select to authenticated
using (id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "Admins can update profiles" on public.profiles;
create policy "Admins can update profiles" on public.profiles
for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Active members can read active links" on public.links;
create policy "Active members can read active links" on public.links
for select to authenticated
using (is_active = true and (select public.is_active_member()));

drop policy if exists "Admins can manage links" on public.links;
create policy "Admins can manage links" on public.links
for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

insert into public.links (title,url,sort_order,is_active)
select 'MY LINK ' || lpad(n::text,2,'0'), 'https://example.com', n, true
from generate_series(1,10) n
where not exists (select 1 from public.links);

-- After creating your account, replace YOUR_EMAIL below and run this once
-- to grant yourself admin access:
-- update public.profiles set role = 'admin' where email = 'YOUR_EMAIL';
