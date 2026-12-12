"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { credentialsSchema, safeRedirectPath } from "@personal-os/validation";
import { NAV_SECTIONS } from "@personal-os/shared";
import { createClient } from "@/lib/supabase/server";

export type AuthFormState = { status: "idle" | "error" | "check-email"; message?: string; email?: string };

function readCredentials(formData: FormData) {
  return credentialsSchema.safeParse({
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });
}

export async function signIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = readCredentials(formData);
  if (!parsed.success)
    return { status: "error", message: parsed.error.issues[0]?.message, email: String(formData.get("email") ?? "") };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  // One message for wrong email and wrong password, so the form does not reveal which accounts exist.
  if (error)
    return { status: "error", message: "That email and password don't match an account.", email: parsed.data.email };

  const next = safeRedirectPath(formData.get("next"));
  redirect(next === "/" ? await landingPath(supabase) : next);
}

/** The page the user chose under Settings > Open on. */
async function landingPath(supabase: Awaited<ReturnType<typeof createClient>>): Promise<string> {
  const { data } = await supabase.from("user_settings").select("default_landing").maybeSingle();
  const section = NAV_SECTIONS.find((s) => s.id === data?.default_landing);
  return section?.href ?? "/";
}

export async function signUp(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = readCredentials(formData);
  if (!parsed.success)
    return { status: "error", message: parsed.error.issues[0]?.message, email: String(formData.get("email") ?? "") };

  const supabase = await createClient();
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? (await headers()).get("origin") ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) return { status: "error", message: error.message, email: parsed.data.email };

  // With email confirmation on, there is no session yet.
  if (!data.session) return { status: "check-email", email: parsed.data.email };
  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
