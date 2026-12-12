import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Finance" };

export default function Page() {
  return <ComingSoon title="Finance" description="Accounts, budgets and savings goals, tracked by hand." phase={6} />;
}
