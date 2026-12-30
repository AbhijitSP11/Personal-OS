import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { EmptyWidget } from "@/components/dashboard/widget";
import { getAccount, requireUser } from "@/lib/auth";
import { projectStatus, todayIn } from "@/lib/projects";

const SHOWN = 4;

/** The Overview's "Active projects" region: what is in progress, most recently worked on first. */
export async function ActiveProjects() {
  const [{ supabase, userId }, { profile }] = await Promise.all([requireUser(), getAccount()]);
  const { data, error } = await supabase
    .from("projects")
    .select("id, name, progress, is_live, last_activity_on")
    .eq("user_id", userId)
    .order("last_activity_on", { ascending: false });
  if (error) throw new Error(`Could not load projects: ${error.message}`);

  const today = todayIn(profile?.timezone ?? "UTC");
  const active = data.filter((p) => projectStatus(p, today) === "in_progress");
  const goToProjects = <Button label="Go to Projects" href="/projects" size="sm" />;

  if (!active.length) {
    return (
      <EmptyWidget
        title="Active projects"
        emptyTitle={data.length ? "Nothing in progress" : "No projects yet"}
        emptyDescription="Projects you've worked on in the last 7 days show here."
        action={goToProjects}
      />
    );
  }
  return (
    <Card padding={4} height="100%">
      <VStack gap={4}>
        <Heading level={2}>Active projects</Heading>
        {active
          .slice(0, SHOWN)
          .map((p) =>
            p.progress === null ? (
              <Text key={p.id}>{p.name}</Text>
            ) : (
              <ProgressBar key={p.id} label={p.name} value={p.progress} hasValueLabel />
            ),
          )}
        <HStack>{goToProjects}</HStack>
      </VStack>
    </Card>
  );
}
