import type { Metadata } from "next";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { getAccount, requireUser } from "@/lib/auth";
import { todayIn } from "@/lib/projects";
import { ProjectsView } from "./projects-view";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const [{ supabase, userId }, { profile }] = await Promise.all([requireUser(), getAccount()]);
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", userId)
    .order("last_activity_on", { ascending: false })
    .order("name");
  if (error) throw new Error(`Could not load projects: ${error.message}`);

  return (
    <Layout
      contentWidth={1200}
      content={
        <LayoutContent padding={6}>
          <ProjectsView projects={data} today={todayIn(profile?.timezone ?? "UTC")} />
        </LayoutContent>
      }
    />
  );
}
