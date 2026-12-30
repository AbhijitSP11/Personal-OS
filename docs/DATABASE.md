# Database

Supabase CLI migrations in `supabase/migrations` are the only way the schema changes. Never edit a table in the Studio and leave it out of a migration.

## Phase 1 tables

### `public.profiles`

| Column                 | Type        | Notes                                             |
| ---------------------- | ----------- | ------------------------------------------------- |
| id                     | uuid PK     | references `auth.users(id)` on delete cascade     |
| display_name           | text        | 1 to 80 chars, defaults to the email's local part |
| avatar_url             | text        | up to 2048 chars                                  |
| timezone               | text        | IANA zone, default `UTC`                          |
| created_at, updated_at | timestamptz | `updated_at` maintained by trigger                |

### `public.user_settings`

| Column                 | Type        | Notes                                                        |
| ---------------------- | ----------- | ------------------------------------------------------------ |
| user_id                | uuid PK     | references `auth.users(id)` on delete cascade                |
| theme                  | text        | `dark`, `light` or `system`; the app ships dark only for now |
| week_starts_on         | smallint    | 0 (Sunday) to 6                                              |
| default_landing        | text        | `overview`, `ideas`, `projects`, `knowledge`, `planner`      |
| ai_enabled             | boolean     | default false                                                |
| preferences            | jsonb       | object, for later settings                                   |
| created_at, updated_at | timestamptz |                                                              |

Both rows are created by `public.handle_new_user()`, a `security definer` trigger on `auth.users` insert.

## Projects

### `public.projects`

| Column                 | Type        | Notes                                                    |
| ---------------------- | ----------- | -------------------------------------------------------- |
| id                     | uuid PK     |                                                          |
| user_id                | uuid        | owner, references `auth.users(id)` on delete cascade     |
| name                   | text        | 1 to 80 chars                                            |
| goal                   | text        | 1 to 280 chars                                           |
| next_task              | text        | optional, up to 280 chars                                |
| progress               | smallint    | 0 to 100, or null when nobody has judged it              |
| is_live                | boolean     | deployed and open to people                              |
| url                    | text        | optional, http or https                                  |
| last_activity_on       | date        | the day it was last worked on; entered by hand or import |
| created_at, updated_at | timestamptz |                                                          |

Status is not stored. `apps/web/src/lib/projects.ts` works it out: Live when `is_live`, otherwise In progress under 7 days since `last_activity_on`, At rest from 7 to 30, Stale after that. Owners may also delete their own rows.

"Import list" on the page takes a JSON array of objects with these column names (`name`, `goal` and `last_activity_on` are required). This repository is public, so keep real project lists out of it.

## Row-level security

RLS is on for every table. For `profiles` and `user_settings`: Policies allow `select`, `insert` and `update` only where `auth.uid()` equals the owner column. There is no delete policy: rows go away when the auth user is deleted. Grants are tight as well: `anon` has nothing; `authenticated` may update only the editable columns, so nobody can change a row's owner even on their own row.

`tests/rls.test.ts` checks all of this with two real users: own-row visibility, cross-user reads, updates, inserts and deletes, anonymous access, ownership changes and check constraints.

## Workflow

```bash
npx supabase migration new <name>   # write SQL
pnpm db:reset                       # apply locally
pnpm db:types                       # regenerate types
pnpm test:rls
```
