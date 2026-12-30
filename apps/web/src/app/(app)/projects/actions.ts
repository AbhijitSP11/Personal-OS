"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { projectImportSchema, projectSchema } from "@personal-os/validation";
import { requireUser } from "@/lib/auth";

export type ActionResult = { ok: true; message: string } | { ok: false; message: string };

const idSchema = z.uuid();
const MAX_IMPORT_CHARS = 200_000;

function refresh() {
  revalidatePath("/projects");
  revalidatePath("/");
}

/** Adds a project, or updates it when an id is given. */
export async function saveProject(id: string | null, input: unknown): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };
  if (id !== null && !idSchema.safeParse(id).success) return { ok: false, message: "That project doesn't exist." };

  // RLS also limits this to the caller's rows; the eq() is the server-side ownership check.
  const { data, error } =
    id === null
      ? await supabase
          .from("projects")
          .insert({ ...parsed.data, user_id: userId })
          .select("id")
      : await supabase.from("projects").update(parsed.data).eq("id", id).eq("user_id", userId).select("id");
  if (error) return { ok: false, message: "Couldn't save the project. Try again." };
  if (!data.length) return { ok: false, message: "That project no longer exists." };
  refresh();
  return { ok: true, message: id === null ? "Project added" : "Project saved" };
}

export async function deleteProject(id: string): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "That project doesn't exist." };
  const { error } = await supabase.from("projects").delete().eq("id", id).eq("user_id", userId);
  if (error) return { ok: false, message: "Couldn't delete the project. Try again." };
  refresh();
  return { ok: true, message: "Project deleted" };
}

/** Adds every project in a pasted JSON list. Names already on the page are skipped, so pasting twice is safe. */
export async function importProjects(text: string): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();
  if (typeof text !== "string" || text.length > MAX_IMPORT_CHARS)
    return { ok: false, message: "That list is too long." };

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, message: "That isn't a project list. Paste the whole file, from [ to ]." };
  }
  const parsed = projectImportSchema.safeParse(json);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const row = typeof issue?.path[0] === "number" ? `Project ${issue.path[0] + 1}: ` : "";
    return { ok: false, message: `${row}${issue?.message ?? "Check the list."}` };
  }

  const existing = await supabase.from("projects").select("name").eq("user_id", userId);
  if (existing.error) return { ok: false, message: "Couldn't read your projects. Try again." };
  const seen = new Set(existing.data.map((p) => p.name.toLowerCase()));
  const rows = parsed.data.filter((p) => {
    const key = p.name.toLowerCase();
    return seen.has(key) ? false : Boolean(seen.add(key));
  });
  if (!rows.length) return { ok: true, message: "Every project in that list is already here" };

  const { error } = await supabase.from("projects").insert(rows.map((p) => ({ ...p, user_id: userId })));
  if (error) return { ok: false, message: "Couldn't add the projects. Try again." };
  refresh();
  return { ok: true, message: rows.length === 1 ? "1 project added" : `${rows.length} projects added` };
}
