import { z } from "zod";

/** IANA time zone, checked against the runtime's Intl database. */
export const timezoneSchema = z
  .string()
  .min(1)
  .max(64)
  .refine((tz) => {
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: tz });
      return true;
    } catch {
      return false;
    }
  }, "Unknown time zone");

export const profileUpdateSchema = z.object({
  display_name: z.string().trim().min(1, "Name is required").max(80, "Name must be 80 characters or fewer"),
  timezone: timezoneSchema,
});
export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;

export const themeSchema = z.enum(["dark", "light", "system"]);
export const landingSchema = z.enum(["overview", "ideas", "projects", "knowledge", "planner"]);

export const settingsUpdateSchema = z.object({
  theme: themeSchema,
  week_starts_on: z.coerce.number().int().min(0).max(6),
  default_landing: landingSchema,
  ai_enabled: z.boolean(),
});
export type SettingsUpdate = z.infer<typeof settingsUpdateSchema>;

export const credentialsSchema = z.object({
  email: z.email("Enter a valid email").max(254),
  password: z.string().min(8, "Use at least 8 characters").max(72),
});
export type Credentials = z.infer<typeof credentialsSchema>;

/** Only allow same-origin relative redirects after auth (blocks open redirects). */
export function safeRedirectPath(input: unknown, fallback = "/"): string {
  if (typeof input !== "string") return fallback;
  if (!input.startsWith("/") || input.startsWith("//") || input.startsWith("/\\")) return fallback;
  return input;
}
