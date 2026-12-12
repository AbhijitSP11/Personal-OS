import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "AI Agents" };

export default function Page() {
  return (
    <ComingSoon
      title="AI Agents"
      description="Research, evaluation and planning agents that propose changes for your approval."
      phase={4}
    />
  );
}
