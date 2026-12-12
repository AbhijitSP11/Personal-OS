"use client";

import { useEffect } from "react";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Center } from "@astryxdesign/core/Center";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Button } from "@astryxdesign/core/Button";

export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <AppShell>
      <Center axis="both" padding={6} height="100%">
        <EmptyState
          headingLevel={1}
          title="Something went wrong"
          description={
            error.digest ? `The page failed to load. Reference: ${error.digest}` : "The page failed to load."
          }
          actions={<Button label="Try again" variant="primary" onClick={reset} />}
        />
      </Center>
    </AppShell>
  );
}
