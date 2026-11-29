-- Create in Supabase SQL Editor (or apply with the Supabase CLI).
-- Client-selected roles are requests only. New accounts always receive the student role.

create extension if not exists pgcrypto;

do $$ begin
  create type public.app_role as enum ('student', 'teacher', 'parent');
exception when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role public.app_role not null default 'student',
  requested_role public.app_role not null default 'student',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_full_name_length check (char_length(full_name) <= 120)
);

comment on column public.profiles.role is 'Effective role. Assigned as student on signup; elevated roles must be granted by an administrator.';
comment on column public.profiles.requested_role is 'Signup role preference; this request does not grant privileges.';

create or replace function public.set_profile_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_profile_updated_at();

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested public.app_role;
begin
  begin
    requested := coalesce((new.raw_user_meta_data ->> 'requested_role')::public.app_role, 'student'::public.app_role);
  exception when invalid_text_representation then
    requested := 'student'::public.app_role;
  end;
  insert into public.profiles (id, full_name, role, requested_role)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120),
    'student'::public.app_role,
    requested
  );
  return new;
end;
$$;

revoke all on function public.handle_new_user_profile() from public, anon, authenticated;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users
for each row execute function public.handle_new_user_profile();

alter table public.profiles enable row level security;
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (full_name) on table public.profiles to authenticated;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
on public.profiles for select to authenticated
using (id = (select auth.uid()));

drop policy if exists "Users can update own profile name" on public.profiles;
create policy "Users can update own profile name"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- Do not create a client-side INSERT policy. The auth trigger creates profiles.
-- Elevated roles must be explicitly granted by an administrator in the SQL Editor:
-- update public.profiles set role = 'teacher' where id = '<auth.users UUID>';
-- update public.profiles set role = 'parent' where id = '<auth.users UUID>';
