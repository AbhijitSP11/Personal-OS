"use server";

import { revalidatePath } from "next/cache";
import { profileUpdateSchema, settingsUpdateSchema } from "@personal-os/validation";
import { requireUser } from "@/lib/auth";

export type SaveState = { status: "idle" | "saved" | "error"; message?: string; at?: number };

export async function updateProfile(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const { supabase, userId } = await requireUser();
  const parsed = profileUpdateSchema.safeParse({
    display_name: formData.get("display_name"),
    timezone: formData.get("timezone"),
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };

  // RLS also restricts this to the caller's row; the eq() is the server-side ownership check.
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", userId);
  if (error) return { status: "error", message: "Couldn't save your profile. Try again." };
  revalidatePath("/", "layout");
  return { status: "saved", at: Date.now() };
}

export async function updateSettings(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const { supabase, userId } = await requireUser();
  const parsed = settingsUpdateSchema.safeParse({
    theme: "dark",
    week_starts_on: formData.get("week_starts_on"),
    default_landing: formData.get("default_landing"),
    ai_enabled: formData.get("ai_enabled") === "on",
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };

  const { error } = await supabase.from("user_settings").update(parsed.data).eq("user_id", userId);
  if (error) return { status: "error", message: "Couldn't save your settings. Try again." };
  revalidatePath("/settings");
  return { status: "saved", at: Date.now() };
}
