import {
  LayoutDashboard,
  Lightbulb,
  FolderKanban,
  Bot,
  BookOpen,
  CalendarDays,
  Wallet,
  NotebookPen,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { NAV_SECTIONS, type NavSectionId } from "@personal-os/shared";

export const NAV_ICONS: Record<NavSectionId, LucideIcon> = {
  overview: LayoutDashboard,
  ideas: Lightbulb,
  projects: FolderKanban,
  agents: Bot,
  knowledge: BookOpen,
  planner: CalendarDays,
  finance: Wallet,
  journal: NotebookPen,
  settings: Settings,
};

/** Sidebar groups (structure adapted from 21st.dev "Dashboard Sidebar" by arunjdass). */
export const NAV_GROUPS: { title: string; ids: NavSectionId[] }[] = [
  { title: "Home", ids: ["overview"] },
  { title: "Work", ids: ["ideas", "projects", "agents", "knowledge"] },
  { title: "Life", ids: ["planner", "journal", "finance"] },
];

export function sectionFor(pathname: string) {
  return (
    NAV_SECTIONS.find((s) => s.href !== "/" && (pathname === s.href || pathname.startsWith(`${s.href}/`))) ??
    NAV_SECTIONS[0]
  );
}
