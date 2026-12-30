import type { Project } from "@personal-os/shared";

export type ProjectStatus = "in_progress" | "live" | "at_rest" | "stale";

/** Worked on within this many days counts as in progress. */
export const ACTIVE_UNDER_DAYS = 7;
/** Untouched for longer than this many days counts as stale. */
export const STALE_OVER_DAYS = 30;

export const PROJECT_STATUSES: {
  id: ProjectStatus;
  label: string;
  dot: "accent" | "success" | "neutral" | "warning";
  meaning: string;
}[] = [
  { id: "in_progress", label: "In progress", dot: "accent", meaning: "Worked on in the last 7 days" },
  { id: "live", label: "Live", dot: "success", meaning: "Deployed and open to people" },
  { id: "at_rest", label: "At rest", dot: "neutral", meaning: "Last worked on 7 to 30 days ago" },
  { id: "stale", label: "Stale", dot: "warning", meaning: "Not touched for more than 30 days" },
];

/** Today's date (YYYY-MM-DD) in a time zone, falling back to UTC for an unknown one. */
export function todayIn(timezone: string, now = new Date()): string {
  const format = (timeZone: string) => new Intl.DateTimeFormat("en-CA", { timeZone }).format(now);
  try {
    return format(timezone);
  } catch {
    return format("UTC");
  }
}

/** Whole days from one YYYY-MM-DD date to another; never negative. */
export function daysBetween(from: string, to: string): number {
  return Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000));
}

export function projectStatus(project: Pick<Project, "is_live" | "last_activity_on">, today: string): ProjectStatus {
  if (project.is_live) return "live";
  const days = daysBetween(project.last_activity_on, today);
  if (days < ACTIVE_UNDER_DAYS) return "in_progress";
  return days <= STALE_OVER_DAYS ? "at_rest" : "stale";
}

export function lastWorkedOn(date: string, today: string): string {
  const days = daysBetween(date, today);
  if (days === 0) return "Worked on today";
  if (days === 1) return "Worked on yesterday";
  if (days <= STALE_OVER_DAYS) return `Worked on ${days} days ago`;
  const label = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  return `Last worked on ${label.format(new Date(date))}`;
}
