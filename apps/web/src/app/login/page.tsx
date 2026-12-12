import type { Metadata } from "next";
import { safeRedirectPath } from "@personal-os/validation";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = safeRedirectPath(typeof params.next === "string" ? params.next : undefined);
  const linkError = params.error === "link";
  return <LoginForm next={next} linkError={linkError} />;
}
