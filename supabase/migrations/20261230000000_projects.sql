-- Projects: one row per project the user is tracking, with its goal, next task
-- and progress. In progress / At rest / Stale is not stored: the app works it
-- out from last_activity_on, so it never goes out of date.
-- RLS: every row is visible and editable only by its owner.

create table public.projects (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name             text not null check (char_length(name) between 1 and 80),
  goal             text not null check (char_length(goal) between 1 and 280),
  next_task        text check (next_task is null or char_length(next_task) between 1 and 280),
  progress         smallint check (progress is null or progress between 0 and 100),
  is_live          boolean not null default false,
  url              text check (url is null or (url ~* '^https?://' and char_length(url) <= 2048)),
  last_activity_on date not null default current_date,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

comment on table public.projects is 'Projects a user is tracking. Owner-only via RLS.';
comment on column public.projects.progress is 'Percent done, or null when nobody has judged it yet.';

create index projects_user_activity_idx on public.projects (user_id, last_activity_on desc);

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

alter table public.projects enable row level security;

revoke all on public.projects from anon, authenticated;
grant select, insert, delete on public.projects to authenticated;
-- The owner column and created_at can never be changed, even on your own row.
grant update (name, goal, next_task, progress, is_live, url, last_activity_on) on public.projects to authenticated;

create policy "projects: owner can select"
  on public.projects for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "projects: owner can insert"
  on public.projects for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "projects: owner can update"
  on public.projects for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "projects: owner can delete"
  on public.projects for delete to authenticated
  using ((select auth.uid()) = user_id);
