"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { Card } from "@astryxdesign/core/Card";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Heading } from "@astryxdesign/core/Heading";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { Switch } from "@astryxdesign/core/Switch";
import { Button } from "@astryxdesign/core/Button";
import { Banner } from "@astryxdesign/core/Banner";
import { useToast } from "@astryxdesign/core/Toast";
import { updateProfile, updateSettings, type SaveState } from "./actions";

const idle: SaveState = { status: "idle" };

function useSavedToast(state: SaveState, message: string) {
  const showToast = useToast();
  useEffect(() => {
    if (state.status === "saved") showToast({ body: message, uniqueID: `saved-${state.at}` });
  }, [state, message, showToast]);
}

function timezones(): string[] {
  const supported = (Intl as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone");
  return supported && supported.length ? ["UTC", ...supported.filter((z) => z !== "UTC")] : ["UTC"];
}

export function ProfileForm({ displayName, timezone }: { displayName: string; timezone: string }) {
  const [state, action, pending] = useActionState(updateProfile, idle);
  const [name, setName] = useState(displayName);
  const [tz, setTz] = useState<string>(timezone);
  const zones = useMemo(() => {
    const all = timezones();
    return all.includes(tz) ? all : [tz, ...all];
  }, [tz]);
  useSavedToast(state, "Profile saved");

  return (
    <Card padding={6}>
      <form action={action}>
        <VStack gap={4}>
          <Heading level={2}>Profile</Heading>
          {state.status === "error" ? (
            <Banner status="error" title={state.message ?? "Couldn't save."} collapsible={false} />
          ) : null}
          <TextInput
            label="Display name"
            htmlName="display_name"
            value={name}
            onChange={setName}
            isRequired
            autoComplete="name"
          />
          <Selector
            label="Time zone"
            description="Dates and your daily plan follow this zone."
            htmlName="timezone"
            options={zones}
            value={tz}
            onChange={(v) => v && setTz(v)}
            hasSearch
          />
          <HStack hAlign="end">
            <Button type="submit" variant="primary" label="Save profile" isLoading={pending} />
          </HStack>
        </VStack>
      </form>
    </Card>
  );
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const LANDINGS = [
  { value: "overview", label: "Overview" },
  { value: "ideas", label: "Idea Lab" },
  { value: "projects", label: "Projects" },
  { value: "knowledge", label: "Knowledge" },
  { value: "planner", label: "Life Planner" },
];

export function PreferencesForm({
  weekStartsOn,
  defaultLanding,
  aiEnabled,
}: {
  weekStartsOn: number;
  defaultLanding: string;
  aiEnabled: boolean;
}) {
  const [state, action, pending] = useActionState(updateSettings, idle);
  const [week, setWeek] = useState(String(weekStartsOn));
  const [landing, setLanding] = useState(defaultLanding);
  const [ai, setAi] = useState(aiEnabled);
  useSavedToast(state, "Preferences saved");

  return (
    <Card padding={6}>
      <form action={action}>
        <VStack gap={4}>
          <Heading level={2}>Preferences</Heading>
          {state.status === "error" ? (
            <Banner status="error" title={state.message ?? "Couldn't save."} collapsible={false} />
          ) : null}
          <Selector
            label="Week starts on"
            htmlName="week_starts_on"
            options={WEEKDAYS.map((d, i) => ({ value: String(i), label: d }))}
            value={week}
            onChange={(v) => v && setWeek(v)}
          />
          <Selector
            label="Open on"
            description="The page you land on after signing in."
            htmlName="default_landing"
            options={LANDINGS}
            value={landing}
            onChange={(v) => v && setLanding(v)}
          />
          <Switch
            label="AI assistance"
            description="Off until the agent framework ships. Agents will only ever propose changes for you to approve."
            htmlName="ai_enabled"
            value={ai}
            onChange={setAi}
            labelPosition="start"
            labelSpacing="spread"
            width="100%"
          />
          <HStack hAlign="end">
            <Button type="submit" variant="primary" label="Save preferences" isLoading={pending} />
          </HStack>
        </VStack>
      </form>
    </Card>
  );
}
