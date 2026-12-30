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

/** Empty text means "not set", which the database stores as null. */
const optionalText = (max: number, tooLong: string) =>
  z
    .string()
    .trim()
    .max(max, tooLong)
    .nullish()
    .transform((v) => v || null);

export const projectSchema = z.object({
  name: z.string("Name is required").trim().min(1, "Name is required").max(80, "Name must be 80 characters or fewer"),
  goal: z.string("Goal is required").trim().min(1, "Goal is required").max(280, "Goal must be 280 characters or fewer"),
  next_task: optionalText(280, "Next task must be 280 characters or fewer"),
  progress: z
    .number()
    .int()
    .min(0, "Progress is 0 to 100")
    .max(100, "Progress is 0 to 100")
    .nullish()
    .transform((v) => v ?? null),
  is_live: z.boolean().default(false),
  url: optionalText(2048, "Link is too long").refine(
    (v) => v === null || (/^https?:\/\//i.test(v) && URL.canParse(v)),
    "Link must start with http:// or https://",
  ),
  last_activity_on: z.iso.date("Last worked on must be a date"),
});
export type ProjectInput = z.infer<typeof projectSchema>;

/** A pasted list of projects. */
export const projectImportSchema = z.array(projectSchema, "Expected a list of projects").min(1).max(100);
