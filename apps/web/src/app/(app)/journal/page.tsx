import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Journal" };

export default function Page() {
  return (
    <ComingSoon
      title="Journal"
      description="A private journal, kept out of agent context unless you choose otherwise."
      phase={5}
    />
  );
}
