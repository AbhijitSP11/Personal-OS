# Architecture (Phase 1)

## Request flow

1. `apps/web/src/proxy.ts` (Next 16's replacement for middleware) runs on every non-static request. It creates a Supabase server client bound to the request cookies, calls `auth.getClaims()` to validate and refresh the session, and redirects signed-out visitors to `/login?next=…`.
2. The `(app)` route group's layout calls `getAccount()` (`src/lib/auth.ts`). That repeats the session check on the server, so a page never relies on the proxy alone, and loads the user's profile and settings through RLS.
3. Server actions (`login/actions.ts`, `(app)/settings/actions.ts`) call `requireUser()`, validate input with the Zod schemas from `@personal-os/validation`, and write with the user's own Supabase client. RLS enforces ownership; the actions also filter by the user's id.

## Boundaries

- UI: Astryx components only, in `src/app` and `src/components`. No raw layout `div`s.
- Data access: `src/lib/supabase/{server,client,proxy}.ts`. The browser client exists for later realtime work; Phase 1 does every read and write on the server.
- Domain validation: `packages/validation`. Shared types: `packages/shared`.
- Secrets: the web app only ever sees the publishable key. The secret key is used by the RLS test suite and nothing else.

## Auth

Email and password through Supabase Auth. Sign-up sends a confirmation link to `/auth/callback` when confirmations are on (they are off locally). The redirect after sign-in goes through `safeRedirectPath()`, which only accepts same-origin paths. Without an explicit `next`, sign-in lands on the page chosen under Settings > Open on.

## Error and loading states

- `src/app/(app)/loading.tsx`: skeleton shaped like the dashboard.
- `src/app/(app)/error.tsx`: keeps the shell, offers retry.
- `src/app/error.tsx`, `global-error.tsx`, `not-found.tsx` for everything else.
