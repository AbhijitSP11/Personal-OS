# Security notes

- **RLS on every user-owned table**, with explicit policies per operation, tested with two users (`pnpm test:rls`). New tables must ship with policies and tests in the same migration.
- **Server-side ownership checks** in every server action (`requireUser()` plus an `eq()` on the user's id), in addition to RLS.
- **Session checks on the server**: the proxy redirects, and the `(app)` layout and every action check again with `auth.getClaims()`, which verifies the JWT.
- **Keys**: only `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` reaches the browser. `SUPABASE_SECRET_KEY` bypasses RLS; it is used only by the test suite and must never get a `NEXT_PUBLIC_` prefix.
- **Input validation**: Zod schemas in `packages/validation` for every server action; database check constraints as a second layer.
- **Open redirects**: post-auth redirects go through `safeRedirectPath()` (same-origin paths only).
- **Account enumeration**: sign-in returns one message for a wrong email or a wrong password.
- **Headers**: `X-Frame-Options: DENY`, `nosniff`, a strict referrer policy; `poweredByHeader` off; pages are `noindex`.
- **Quick capture** does not pretend to save. It stays disabled until Phase 2 gives it a table.

Before production: turn on email confirmations and leaked-password protection in the hosted Supabase project, set the site URL and redirect URLs, and keep dev, staging and production keys separate.
