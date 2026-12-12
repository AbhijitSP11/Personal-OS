"use client";

import { useActionState, useState } from "react";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/Stack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Button } from "@astryxdesign/core/Button";
import { Banner } from "@astryxdesign/core/Banner";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { signIn, signUp, type AuthFormState } from "./actions";

const initial: AuthFormState = { status: "idle" };

export function LoginForm({ next, linkError }: { next: string; linkError: boolean }) {
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [signInState, signInAction, signInPending] = useActionState(signIn, initial);
  const [signUpState, signUpAction, signUpPending] = useActionState(signUp, initial);
  const state = mode === "sign-in" ? signInState : signUpState;
  const pending = mode === "sign-in" ? signInPending : signUpPending;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <AppShell>
      <Center axis="both" padding={6} height="100%">
        <VStack gap={4} width="100%" maxWidth={400}>
          <VStack gap={1}>
            <Heading level={1}>Personal OS</Heading>
            <Text color="secondary">Your ideas, projects, notes and days in one place.</Text>
          </VStack>
          <Card padding={6} width="100%">
            <form action={mode === "sign-in" ? signInAction : signUpAction} noValidate>
              <input type="hidden" name="next" value={next} />
              <VStack gap={4}>
                <SegmentedControl
                  label="Account"
                  value={mode}
                  onChange={(v: string) => setMode(v === "sign-up" ? "sign-up" : "sign-in")}
                  layout="fill"
                >
                  <SegmentedControlItem value="sign-in" label="Sign in" />
                  <SegmentedControlItem value="sign-up" label="Create account" />
                </SegmentedControl>
                {linkError && mode === "sign-in" && state.status === "idle" ? (
                  <Banner
                    status="error"
                    title="That link has expired or was already used. Sign in again."
                    collapsible={false}
                  />
                ) : null}
                {state.status === "error" ? (
                  <Banner status="error" title={state.message ?? "Something went wrong."} collapsible={false} />
                ) : null}
                {state.status === "check-email" ? (
                  <Banner
                    status="success"
                    title={`Check ${state.email} for a link to confirm your account.`}
                    collapsible={false}
                  />
                ) : null}
                <TextInput
                  label="Email"
                  type="email"
                  htmlName="email"
                  autoComplete="email"
                  value={email}
                  onChange={setEmail}
                  isRequired
                />
                <TextInput
                  label="Password"
                  type="password"
                  htmlName="password"
                  autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                  description={mode === "sign-up" ? "At least 8 characters." : undefined}
                  value={password}
                  onChange={setPassword}
                  isRequired
                />
                <Button
                  type="submit"
                  variant="primary"
                  label={mode === "sign-in" ? "Sign in" : "Create account"}
                  isLoading={pending}
                  width="100%"
                />
              </VStack>
            </form>
          </Card>
        </VStack>
      </Center>
    </AppShell>
  );
}
