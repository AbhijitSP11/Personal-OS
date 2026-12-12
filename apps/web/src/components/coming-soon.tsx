import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { VStack } from "@astryxdesign/core/Stack";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Button } from "@astryxdesign/core/Button";
import { PageHeader } from "@/components/page-header";

/** Placeholder for a module that a later phase builds. Says plainly what is coming instead of showing fake data. */
export function ComingSoon({ title, description, phase }: { title: string; description: string; phase: number }) {
  return (
    <Layout
      contentWidth={960}
      content={
        <LayoutContent padding={6}>
          <VStack gap={6}>
            <PageHeader title={title} description={description} />
            <Card padding={8}>
              <EmptyState
                headingLevel={2}
                title={`${title} arrives in phase ${phase}`}
                description="This part of Personal OS isn't built yet. The navigation is here so you can see where it will live."
                actions={<Button label="Back to Overview" href="/" />}
              />
            </Card>
          </VStack>
        </LayoutContent>
      }
    />
  );
}
