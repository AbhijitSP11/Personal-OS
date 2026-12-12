import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { VStack } from "@astryxdesign/core/Stack";
import { Grid } from "@astryxdesign/core/Grid";
import { Skeleton } from "@astryxdesign/core/Skeleton";

/** Skeleton in the shape of the dashboard: a header, then a grid of widgets. */
export default function Loading() {
  return (
    <Layout
      contentWidth={1200}
      content={
        <LayoutContent padding={6}>
          <VStack gap={6}>
            <VStack gap={2}>
              <Skeleton width={180} height={32} />
              <Skeleton width={240} height={18} index={1} />
            </VStack>
            <Grid columns={{ minWidth: 320, repeat: "fill" }} gap={4}>
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} height={200} index={i + 2} />
              ))}
            </Grid>
          </VStack>
        </LayoutContent>
      }
    />
  );
}
