import { AppShell } from "@astryxdesign/core/AppShell";
import { Center } from "@astryxdesign/core/Center";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Button } from "@astryxdesign/core/Button";

export default function NotFound() {
  return (
    <AppShell>
      <Center axis="both" padding={6} height="100%">
        <EmptyState
          headingLevel={1}
          title="Page not found"
          description="That address doesn't match anything in Personal OS."
          actions={<Button label="Back to Overview" href="/" variant="primary" />}
        />
      </Center>
    </AppShell>
  );
}
