/** Paths reachable without a session. Everything else requires sign-in. */
const PUBLIC_PATHS = ["/login", "/auth/callback", "/auth/confirm"];

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
