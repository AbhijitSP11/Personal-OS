import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/Stack";
import { Heading } from "@astryxdesign/core/Heading";
import { EmptyState } from "@astryxdesign/core/EmptyState";

export type WidgetProps = {
  title: string;
  /** What belongs here once there is data. */
  emptyTitle: string;
  emptyDescription: string;
  /** The one action that fills it. */
  action?: React.ReactNode;
};

/** A dashboard region in its empty state. Phase 2+ swaps in the loaded, error and full states. */
export function EmptyWidget({ title, emptyTitle, emptyDescription, action }: WidgetProps) {
  return (
    <Card padding={4} height="100%">
      <VStack gap={3} height="100%">
        <Heading level={2}>{title}</Heading>
        <EmptyState isCompact headingLevel={3} title={emptyTitle} description={emptyDescription} actions={action} />
      </VStack>
    </Card>
  );
}
