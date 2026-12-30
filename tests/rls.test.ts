/**
 * Row-level security, verified with two real users against the local Supabase
 * stack (`pnpm db:start`). Each user signs in with the publishable key, exactly
 * like the browser, so every query runs through RLS. The secret key is used
 * only to create and delete the test users.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../packages/shared/src/database.types";

const URL = process.env.SUPABASE_URL ?? "http://127.0.0.1:54321";
const PUBLISHABLE = process.env.SUPABASE_PUBLISHABLE_KEY;
const SECRET = process.env.SUPABASE_SECRET_KEY;
if (!PUBLISHABLE || !SECRET) {
  throw new Error(
    "Set SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY (from `supabase status`) to run the RLS suite.",
  );
}

type Client = SupabaseClient<Database>;
const admin = createClient<Database>(URL, SECRET, { auth: { persistSession: false } });
const run = Date.now();
const password = "correct-horse-battery-staple";

async function makeUser(label: string) {
  const email = `rls-${label}-${run}@example.test`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { display_name: `User ${label.toUpperCase()}` },
  });
  if (error || !data.user) throw error ?? new Error("createUser failed");
  const client = createClient<Database>(URL, PUBLISHABLE!, { auth: { persistSession: false } });
  const signIn = await client.auth.signInWithPassword({ email, password });
  if (signIn.error) throw signIn.error;
  return { id: data.user.id, client };
}

let a: { id: string; client: Client };
let b: { id: string; client: Client };
const anon = createClient<Database>(URL, PUBLISHABLE, { auth: { persistSession: false } });

beforeAll(async () => {
  a = await makeUser("a");
  b = await makeUser("b");
});

afterAll(async () => {
  for (const u of [a, b]) if (u) await admin.auth.admin.deleteUser(u.id);
});

describe("signup trigger", () => {
  it("creates a profile and settings row for each new user", async () => {
    const p = await a.client.from("profiles").select("*").eq("id", a.id).single();
    expect(p.error).toBeNull();
    expect(p.data?.display_name).toBe("User A");
    const s = await a.client.from("user_settings").select("*").eq("user_id", a.id).single();
    expect(s.error).toBeNull();
    expect(s.data?.theme).toBe("dark");
  });
});

describe.each(["profiles", "user_settings"] as const)("%s RLS", (table) => {
  const key = table === "profiles" ? "id" : "user_id";

  it("each user sees only their own row", async () => {
    const ra = await a.client.from(table).select(key);
    const rb = await b.client.from(table).select(key);
    expect(ra.error).toBeNull();
    expect(rb.error).toBeNull();
    expect(ra.data?.map((r) => (r as Record<string, string>)[key])).toEqual([a.id]);
    expect(rb.data?.map((r) => (r as Record<string, string>)[key])).toEqual([b.id]);
  });

  it("a user cannot read another user's row by id", async () => {
    const r = await a.client.from(table).select("*").eq(key, b.id);
    expect(r.error).toBeNull();
    expect(r.data).toEqual([]);
  });

  it("anonymous visitors can't read anything", async () => {
    const r = await anon.from(table).select("*");
    // anon has no grant: either a permission error or an empty set is a pass.
    expect(r.data ?? []).toEqual([]);
  });

  it("a user cannot delete rows, even their own", async () => {
    await a.client.from(table).delete().eq(key, a.id);
    const still = await admin.from(table).select(key).eq(key, a.id);
    expect(still.data).toHaveLength(1);
  });
});

describe("writes", () => {
  it("a user can update their own profile", async () => {
    const r = await a.client
      .from("profiles")
      .update({ display_name: "Alpha", timezone: "Asia/Kolkata" })
      .eq("id", a.id)
      .select();
    expect(r.error).toBeNull();
    expect(r.data?.[0]?.display_name).toBe("Alpha");
  });

  it("a user cannot update another user's profile", async () => {
    const r = await a.client.from("profiles").update({ display_name: "Hijacked" }).eq("id", b.id).select();
    expect(r.data ?? []).toEqual([]);
    const check = await admin.from("profiles").select("display_name").eq("id", b.id).single();
    expect(check.data?.display_name).toBe("User B");
  });

  it("a user cannot update another user's settings", async () => {
    await a.client.from("user_settings").update({ ai_enabled: true }).eq("user_id", b.id);
    const check = await admin.from("user_settings").select("ai_enabled").eq("user_id", b.id).single();
    expect(check.data?.ai_enabled).toBe(false);
  });

  it("a user cannot change who owns their row", async () => {
    const r = await a.client.from("profiles").update({ id: b.id }).eq("id", a.id);
    expect(r.error).not.toBeNull();
    const r2 = await a.client.from("user_settings").update({ user_id: b.id }).eq("user_id", a.id);
    expect(r2.error).not.toBeNull();
  });

  it("a user cannot insert a row for someone else", async () => {
    const r = await a.client.from("user_settings").insert({ user_id: b.id });
    expect(r.error).not.toBeNull();
  });

  it("database checks reject invalid values", async () => {
    const r = await a.client.from("user_settings").update({ week_starts_on: 9 }).eq("user_id", a.id);
    expect(r.error).not.toBeNull();
    const r2 = await a.client.from("user_settings").update({ theme: "neon" }).eq("user_id", a.id);
    expect(r2.error).not.toBeNull();
  });
});

describe("projects RLS", () => {
  const project = { name: "Alpha", goal: "Ship it" };
  let id: string;

  it("a user can add a project and is its owner", async () => {
    const r = await a.client.from("projects").insert(project).select().single();
    expect(r.error).toBeNull();
    expect(r.data?.user_id).toBe(a.id);
    id = r.data!.id;
  });

  it("other users and anonymous visitors can't see, change or delete it", async () => {
    expect((await b.client.from("projects").select("*").eq("id", id)).data).toEqual([]);
    expect((await anon.from("projects").select("*")).data ?? []).toEqual([]);
    expect((await b.client.from("projects").update({ name: "Hijacked" }).eq("id", id).select()).data ?? []).toEqual([]);
    await b.client.from("projects").delete().eq("id", id);
    const still = await admin.from("projects").select("name").eq("id", id).single();
    expect(still.data?.name).toBe("Alpha");
  });

  it("a user cannot add a project for someone else or give one away", async () => {
    expect((await a.client.from("projects").insert({ ...project, user_id: b.id })).error).not.toBeNull();
    expect((await a.client.from("projects").update({ user_id: b.id }).eq("id", id)).error).not.toBeNull();
  });

  it("database checks reject bad progress and links", async () => {
    expect((await a.client.from("projects").update({ progress: 101 }).eq("id", id)).error).not.toBeNull();
    expect((await a.client.from("projects").update({ url: "javascript:alert(1)" }).eq("id", id)).error).not.toBeNull();
  });

  it("the owner can delete it", async () => {
    expect((await a.client.from("projects").delete().eq("id", id)).error).toBeNull();
    expect((await admin.from("projects").select("id").eq("id", id)).data).toEqual([]);
  });
});
