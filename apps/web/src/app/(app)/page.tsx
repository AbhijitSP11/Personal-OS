import type { Metadata } from "next";
import { VStack } from "@astryxdesign/core/Stack";
import { Grid } from "@astryxdesign/core/Grid";
import { Button } from "@astryxdesign/core/Button";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { PageHeader } from "@/components/page-header";
import { EmptyWidget } from "@/components/dashboard/widget";
import { getAccount } from "@/lib/auth";

export const metadata: Metadata = { title: "Overview" };

function todayIn(timezone: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: timezone,
    }).format(new Date());
  } catch {
    return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  }
}

export default async function OverviewPage() {
  const { profile } = await getAccount();
  const timezone = profile?.timezone ?? "UTC";

  return (
    <Layout
      contentWidth={1200}
      content={
        <LayoutContent padding={6}>
          <VStack gap={6}>
            <PageHeader title="Overview" description={todayIn(timezone)} />
            <Grid columns={{ minWidth: 320, repeat: "fill" }} gap={4}>
              <EmptyWidget
                title="Today"
                emptyTitle="No plan for today"
                emptyDescription="Your daily plan, time blocks and top three tasks show here once the Life Planner ships."
                action={<Button label="Open Life Planner" href="/planner" size="sm" />}
              />
              <EmptyWidget
                title="Active projects"
                emptyTitle="No projects yet"
                emptyDescription="Projects you're working on, with their next milestone and open tasks."
                action={<Button label="Go to Projects" href="/projects" size="sm" />}
              />
              <EmptyWidget
                title="Recent ideas"
                emptyTitle="Nothing captured yet"
                emptyDescription="Ideas you capture land here first, so you can evaluate them or turn them into projects."
                action={<Button label="Go to Idea Lab" href="/ideas" size="sm" />}
              />
              <EmptyWidget
                title="Habits"
                emptyTitle="No habits tracked"
                emptyDescription="Your streaks and today's check-ins."
                action={<Button label="Open Life Planner" href="/planner" size="sm" />}
              />
              <EmptyWidget
                title="Approvals"
                emptyTitle="Nothing waiting for you"
                emptyDescription="When an agent proposes a change, it waits here until you approve or reject it."
              />
              <EmptyWidget
                title="Vault sync"
                emptyTitle="No vault connected"
                emptyDescription="Connect your Obsidian vault with the local sync agent to see sync status and conflicts here."
                action={<Button label="Go to Knowledge" href="/knowledge" size="sm" />}
              />
            </Grid>
          </VStack>
        </LayoutContent>
      }
    />
  );
}
