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

## Row-level security

RLS is on for both tables. Policies allow `select`, `insert` and `update` only where `auth.uid()` equals the owner column. There is no delete policy: rows go away when the auth user is deleted. Grants are tight as well: `anon` has nothing; `authenticated` may update only the editable columns, so nobody can change a row's owner even on their own row.

`tests/rls.test.ts` checks all of this with two real users: own-row visibility, cross-user reads, updates, inserts and deletes, anonymous access, ownership changes and check constraints.

## Workflow

```bash
npx supabase migration new <name>   # write SQL
pnpm db:reset                       # apply locally
pnpm db:types                       # regenerate types
pnpm test:rls
```
