import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Life Planner" };

export default function Page() {
  return (
    <ComingSoon title="Life Planner" description="Daily and weekly plans, habits, study and exercise." phase={5} />
  );
}
