import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Knowledge" };

export default function Page() {
  return <ComingSoon title="Knowledge" description="Markdown notes synced with your Obsidian vault." phase={3} />;
}
