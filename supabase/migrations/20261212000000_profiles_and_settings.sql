-- Phase 1: identity and settings.
-- profiles: one row per auth user, created by trigger on signup.
-- user_settings: one row per auth user, created by the same trigger.
-- RLS: every row is visible and editable only by its owner. No deletes from
-- the client; rows go away with the auth user (on delete cascade).

create extension if not exists citext with schema extensions;

-- ---------------------------------------------------------------------------
-- Shared helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 80),
  avatar_url   text check (avatar_url is null or char_length(avatar_url) <= 2048),
  timezone     text not null default 'UTC' check (char_length(timezone) between 1 and 64),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table public.profiles is 'Public-facing identity for each auth user. Owner-only via RLS.';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- user_settings
-- ---------------------------------------------------------------------------
create table public.user_settings (
  user_id            uuid primary key references auth.users (id) on delete cascade,
  theme              text not null default 'dark' check (theme in ('dark', 'light', 'system')),
  week_starts_on     smallint not null default 1 check (week_starts_on between 0 and 6),
  default_landing    text not null default 'overview'
                     check (default_landing in ('overview', 'ideas', 'projects', 'knowledge', 'planner')),
  ai_enabled         boolean not null default false,
  preferences        jsonb not null default '{}'::jsonb check (jsonb_typeof(preferences) = 'object'),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

comment on table public.user_settings is 'Per-user application settings. Owner-only via RLS.';

create trigger user_settings_set_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Create profile + settings when an auth user is created
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    nullif(left(coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)), 80), '')
  )
  on conflict (id) do nothing;

  insert into public.user_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;

-- Keep grants tight: anon gets nothing, authenticated gets only what policies allow.
revoke all on public.profiles from anon, authenticated;
revoke all on public.user_settings from anon, authenticated;
grant select, insert on public.profiles to authenticated;
grant select, insert on public.user_settings to authenticated;

-- Column-level update grants: owners can never change the ownership column
-- or created_at, even on their own row.
grant update (display_name, avatar_url, timezone) on public.profiles to authenticated;
grant update (theme, week_starts_on, default_landing, ai_enabled, preferences) on public.user_settings to authenticated;

create policy "profiles: owner can select"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles: owner can insert"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles: owner can update"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "user_settings: owner can select"
  on public.user_settings for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "user_settings: owner can insert"
  on public.user_settings for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "user_settings: owner can update"
  on public.user_settings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- No delete policies: deletes from the client are denied by default under RLS.
