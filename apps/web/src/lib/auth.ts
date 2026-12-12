import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Server-side session check for every protected page and action. The proxy
 * redirects too, but a page must never trust that alone.
 */
export const requireUser = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  if (error || !sub) redirect("/login");
  return { supabase, userId: sub, email: (data.claims.email as string | undefined) ?? null };
});

/** Profile and settings for the signed-in user. RLS limits both queries to their own rows. */
export const getAccount = cache(async () => {
  const { supabase, userId, email } = await requireUser();
  const [profile, settings] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase.from("user_settings").select("*").eq("user_id", userId).maybeSingle(),
  ]);
  if (profile.error) throw new Error(`Could not load profile: ${profile.error.message}`);
  if (settings.error) throw new Error(`Could not load settings: ${settings.error.message}`);
  return { userId, email, profile: profile.data, settings: settings.data };
});
