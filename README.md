# Personal OS

A private, dark-first workspace for ideas, projects, knowledge and daily life. Built from the
_Personal OS BRD, Architecture and Codex Plan_. This repository currently holds **Phase 1: Foundation**.

## What Phase 1 includes

- Next.js 16 App Router app in `apps/web`, TypeScript strict, pnpm workspace.
- Supabase Auth (email and password) with a session refresh proxy and a server-side session check on every protected page and server action.
- Supabase CLI migrations for `profiles` and `user_settings`, created by a trigger on signup, with row-level security on both.
- Dark app shell: collapsible sidebar, top bar with breadcrumbs, quick capture (Ctrl K / ⌘ K), dashboard widgets with real empty states, settings page, loading skeletons, error boundaries and a 404.
- Generated database types in `packages/shared`, Zod schemas in `packages/validation`.
- Tests: RLS with two real users, unit tests, Playwright end-to-end on desktop and phone.

Not in Phase 1 (by design): Idea Lab, projects and tasks, Knowledge Hub, the Obsidian sync agent, the worker, AI agents. Their pages exist in the navigation and say which phase brings them.

## Stack and design

| Concern           | Choice                                                                                                                                  |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| App               | Next.js 16 (App Router, Turbopack), React 19                                                                                            |
| Data and auth     | Supabase (Postgres, Auth, RLS), `@supabase/ssr`                                                                                         |
| UI components     | [Astryx](https://github.com/meta/astryx) (`@astryxdesign/core`) with Tailwind v4 bridged to Astryx tokens                               |
| Visual direction  | [Hallmark](https://www.usehallmark.com) "Dusk" material (palette, Wix Madefor faces, radius), applied under Hallmark's app-screen rules |
| Sidebar structure | Adapted from 21st.dev [Dashboard Sidebar](https://21st.dev/@arunjdass/components/dashboard-sidebar)                                     |
| Validation        | Zod 4                                                                                                                                   |
| Tests             | Vitest, Playwright                                                                                                                      |

See [docs/DESIGN.md](docs/DESIGN.md) for how these fit together.

## Getting started

Requirements: Node 22+, pnpm 10, Docker (for the local Supabase stack).

```bash
pnpm install
pnpm db:start                     # starts local Supabase and applies migrations
cp .env.example apps/web/.env.local
# paste the Publishable key printed by `pnpm db:start` (or `npx supabase status`)
pnpm dev                          # http://localhost:3000
```

Create an account on the sign-in page. Locally, email confirmation is off; emails land in Mailpit at http://127.0.0.1:54324.

## Scripts

| Command                        | What it does                                                                                                    |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `pnpm dev` / `pnpm build`      | Run or build the web app                                                                                        |
| `pnpm typecheck` / `pnpm lint` | Type check and lint every package                                                                               |
| `pnpm test`                    | Unit tests (validation, routing)                                                                                |
| `pnpm test:rls`                | RLS suite with two users. Needs `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` from `npx supabase status` |
| `pnpm test:e2e`                | Playwright on desktop and phone (needs a build and `apps/web/.env.local`)                                       |
| `pnpm db:reset`                | Rebuild the local database from migrations and `supabase/seed.sql`                                              |
| `pnpm db:types`                | Regenerate `packages/shared/src/database.types.ts`                                                              |

## Layout

```
apps/web/            Next.js app (src/app routes, src/components, src/lib, src/themes)
packages/shared/     Generated DB types, shared constants (navigation)
packages/validation/ Zod schemas used by server actions
supabase/            config.jsonc, migrations/, seed.sql
tests/               RLS integration tests
docs/                Architecture, database, security, design, plan
```

`apps/obsidian-sync`, `apps/worker`, `packages/agent-core`, `packages/integrations` and `packages/ui` from the plan's section 14 are added in the phases that need them.
