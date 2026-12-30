export type { Database, Json } from "./database.types";
import type { Database } from "./database.types";

type PublicTables = Database["public"]["Tables"];
export type Profile = PublicTables["profiles"]["Row"];
export type UserSettings = PublicTables["user_settings"]["Row"];
export type Project = PublicTables["projects"]["Row"];

/** Primary navigation, per BRD §12. Phase 1 ships Overview and Settings; the rest are placeholders. */
export const NAV_SECTIONS = [
  { id: "overview", label: "Overview", href: "/", phase: 1 },
  { id: "ideas", label: "Idea Lab", href: "/ideas", phase: 2 },
  { id: "projects", label: "Projects", href: "/projects", phase: 2 },
  { id: "agents", label: "AI Agents", href: "/agents", phase: 4 },
  { id: "knowledge", label: "Knowledge", href: "/knowledge", phase: 3 },
  { id: "planner", label: "Life Planner", href: "/planner", phase: 5 },
  { id: "finance", label: "Finance", href: "/finance", phase: 6 },
  { id: "journal", label: "Journal", href: "/journal", phase: 5 },
  { id: "settings", label: "Settings", href: "/settings", phase: 1 },
] as const;
export type NavSectionId = (typeof NAV_SECTIONS)[number]["id"];
