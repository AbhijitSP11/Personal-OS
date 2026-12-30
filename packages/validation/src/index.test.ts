import { describe, expect, it } from "vitest";
import { credentialsSchema, profileUpdateSchema, projectSchema, safeRedirectPath, settingsUpdateSchema } from "./index";

describe("profileUpdateSchema", () => {
  it("accepts a valid profile", () => {
    expect(profileUpdateSchema.parse({ display_name: " Abhi ", timezone: "Asia/Kolkata" })).toEqual({
      display_name: "Abhi",
      timezone: "Asia/Kolkata",
    });
  });
  it("rejects an unknown time zone", () => {
    expect(profileUpdateSchema.safeParse({ display_name: "A", timezone: "Mars/Base" }).success).toBe(false);
  });
  it("rejects names over 80 characters", () => {
    expect(profileUpdateSchema.safeParse({ display_name: "x".repeat(81), timezone: "UTC" }).success).toBe(false);
  });
});

describe("settingsUpdateSchema", () => {
  it("coerces week_starts_on from form strings", () => {
    const r = settingsUpdateSchema.parse({
      theme: "dark",
      week_starts_on: "0",
      default_landing: "overview",
      ai_enabled: false,
    });
    expect(r.week_starts_on).toBe(0);
  });
  it("rejects out-of-range values", () => {
    expect(
      settingsUpdateSchema.safeParse({ theme: "neon", week_starts_on: 9, default_landing: "x", ai_enabled: true })
        .success,
    ).toBe(false);
  });
});

describe("credentialsSchema", () => {
  it("requires an email and an 8+ character password", () => {
    expect(credentialsSchema.safeParse({ email: "a@b.co", password: "12345678" }).success).toBe(true);
    expect(credentialsSchema.safeParse({ email: "nope", password: "short" }).success).toBe(false);
  });
});

describe("safeRedirectPath", () => {
  it.each([
    ["/settings", "/settings"],
    ["//evil.com", "/"],
    ["/\\evil.com", "/"],
    ["https://evil.com", "/"],
    [undefined, "/"],
  ])("%s -> %s", (input, expected) => {
    expect(safeRedirectPath(input)).toBe(expected);
  });
});

describe("projectSchema", () => {
  const base = { name: "Personal OS", goal: "One place for everything", last_activity_on: "2026-12-30" };
  it("fills in what is left out", () => {
    expect(projectSchema.parse({ ...base, next_task: "  ", url: "" })).toEqual({
      ...base,
      next_task: null,
      progress: null,
      is_live: false,
      url: null,
    });
  });
  it("rejects links that aren't web addresses", () => {
    expect(projectSchema.safeParse({ ...base, url: "javascript:alert(1)" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, url: "https://example.com" }).success).toBe(true);
  });
  it("rejects progress outside 0 to 100 and dates that don't exist", () => {
    expect(projectSchema.safeParse({ ...base, progress: 101 }).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, last_activity_on: "2026-02-30" }).success).toBe(false);
  });
});
