import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Projects" };

export default function Page() {
  return <ComingSoon title="Projects" description="Projects, milestones, tasks and subtasks." phase={2} />;
}
