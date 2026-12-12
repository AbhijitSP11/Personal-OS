"use client";

import { useEffect } from "react";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { HStack } from "@astryxdesign/core/Stack";
import { Button } from "@astryxdesign/core/Button";

/** Keeps the sidebar and top bar on screen when one page fails. */
export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <Layout
      contentWidth={720}
      content={
        <LayoutContent padding={6}>
          <Card padding={8}>
            <EmptyState
              headingLevel={1}
              title="This page couldn't load"
              description={
                error.digest
                  ? `Check your connection and try again. If it keeps happening, the reference is ${error.digest}.`
                  : "Check your connection and try again."
              }
              actions={
                <HStack gap={2}>
                  <Button label="Try again" variant="primary" onClick={reset} />
                  <Button label="Back to Overview" href="/" />
                </HStack>
              }
            />
          </Card>
        </LayoutContent>
      }
    />
  );
}
