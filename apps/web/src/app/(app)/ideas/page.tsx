import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Idea Lab" };

export default function Page() {
  return (
    <ComingSoon
      title="Idea Lab"
      description="Capture, evaluate and research ideas, then turn the good ones into projects."
      phase={2}
    />
  );
}
