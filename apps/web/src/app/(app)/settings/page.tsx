import type { Metadata } from "next";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { VStack } from "@astryxdesign/core/Stack";
import { PageHeader } from "@/components/page-header";
import { getAccount } from "@/lib/auth";
import { ProfileForm, PreferencesForm } from "./forms";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { profile, settings, email } = await getAccount();
  return (
    <Layout
      contentWidth={720}
      content={
        <LayoutContent padding={6}>
          <VStack gap={6}>
            <PageHeader title="Settings" description={email ? `Signed in as ${email}` : undefined} />
            <ProfileForm displayName={profile?.display_name ?? ""} timezone={profile?.timezone ?? "UTC"} />
            <PreferencesForm
              weekStartsOn={settings?.week_starts_on ?? 1}
              defaultLanding={settings?.default_landing ?? "overview"}
              aiEnabled={settings?.ai_enabled ?? false}
            />
          </VStack>
        </LayoutContent>
      }
    />
  );
}
