import { AppFrame } from "@/components/shell/app-frame";
import { getAccount } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // Server-side session check: redirects to /login without a valid session.
  const { profile, email } = await getAccount();
  const displayName = profile?.display_name ?? email ?? "Account";
  return <AppFrame displayName={displayName}>{children}</AppFrame>;
}
