"use client";

import { useState, useTransition, type FormEvent } from "react";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import type { ISODateString } from "@astryxdesign/core/Calendar";
import { DateInput } from "@astryxdesign/core/DateInput";
import { Dialog } from "@astryxdesign/core/Dialog";
import { Heading } from "@astryxdesign/core/Heading";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Switch } from "@astryxdesign/core/Switch";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useToast } from "@astryxdesign/core/Toast";
import type { Project } from "@personal-os/shared";
import { deleteProject, importProjects, saveProject, type ActionResult } from "./actions";

/** Runs a server action, then closes with a toast or keeps the dialog open with the error. */
function useAction(onDone: () => void) {
  const showToast = useToast();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  function run(action: () => Promise<ActionResult>) {
    setError(null);
    start(async () => {
      try {
        const result = await action();
        if (!result.ok) return setError(result.message);
        showToast({ body: result.message });
        onDone();
      } catch {
        setError("Couldn't reach the server. Try again.");
      }
    });
  }
  return { error, pending, run };
}

export function ProjectDialog({
  project,
  today,
  onClose,
}: {
  project: Project | null;
  today: string;
  onClose: () => void;
}) {
  const [name, setName] = useState(project?.name ?? "");
  const [goal, setGoal] = useState(project?.goal ?? "");
  const [nextTask, setNextTask] = useState(project?.next_task ?? "");
  const [progress, setProgress] = useState<number | null>(project?.progress ?? null);
  const [isLive, setIsLive] = useState(project?.is_live ?? false);
  const [url, setUrl] = useState(project?.url ?? "");
  const [lastActivity, setLastActivity] = useState<string | undefined>(project?.last_activity_on ?? today);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { error, pending, run } = useAction(onClose);

  function submit(e: FormEvent) {
    e.preventDefault();
    run(() =>
      saveProject(project?.id ?? null, {
        name,
        goal,
        next_task: nextTask,
        progress,
        is_live: isLive,
        url,
        last_activity_on: lastActivity ?? "",
      }),
    );
  }

  return (
    <>
      <Dialog
        isOpen
        onOpenChange={(open) => !open && onClose()}
        width={560}
        maxHeight="90dvh"
        purpose="form"
        padding={6}
      >
        <form onSubmit={submit} noValidate>
          <VStack gap={4}>
            <Heading level={2}>{project ? "Edit project" : "Add project"}</Heading>
            {error ? <Banner status="error" title={error} collapsible={false} /> : null}
            <TextInput label="Name" value={name} onChange={setName} isRequired hasAutoFocus />
            <TextArea
              label="Goal"
              description="What this project is for."
              value={goal}
              onChange={setGoal}
              rows={2}
              isRequired
            />
            <TextArea label="Next task" value={nextTask} onChange={setNextTask} rows={2} isOptional />
            <NumberInput
              label="Progress"
              value={progress}
              onChange={(v) => setProgress(v ?? null)}
              min={0}
              max={100}
              units="%"
              isIntegerOnly
              isOptional
              hasClear
            />
            <DateInput
              label="Last worked on"
              description="Sets the status: in progress under 7 days, at rest up to 30, then stale."
              value={lastActivity as ISODateString | undefined}
              onChange={setLastActivity}
              max={today as ISODateString}
              isRequired
            />
            <Switch
              label="Live"
              description="It's deployed and people can use it."
              value={isLive}
              onChange={setIsLive}
              labelPosition="start"
              labelSpacing="spread"
              width="100%"
            />
            <TextInput label="Link" type="url" placeholder="https://" value={url} onChange={setUrl} isOptional />
            <HStack gap={2} hAlign={project ? "between" : "end"}>
              {project ? (
                <Button label="Delete" variant="ghost" onClick={() => setConfirmDelete(true)} isDisabled={pending} />
              ) : null}
              <HStack gap={2}>
                <Button label="Cancel" variant="ghost" onClick={onClose} />
                <Button type="submit" variant="primary" label="Save project" isLoading={pending} />
              </HStack>
            </HStack>
          </VStack>
        </form>
      </Dialog>
      {project ? (
        <AlertDialog
          isOpen={confirmDelete}
          onOpenChange={setConfirmDelete}
          title={`Delete ${project.name}?`}
          description="It disappears from this page for good. The project's code and website aren't touched."
          actionLabel="Delete project"
          isActionLoading={pending}
          onAction={() => {
            setConfirmDelete(false);
            run(() => deleteProject(project.id));
          }}
        />
      ) : null}
    </>
  );
}

export function ImportDialog({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState("");
  const { error, pending, run } = useAction(onClose);
  return (
    <Dialog isOpen onOpenChange={(open) => !open && onClose()} width={560} purpose="form" padding={6}>
      <VStack gap={4}>
        <VStack gap={1}>
          <Heading level={2}>Import list</Heading>
          <Text color="secondary">
            Paste a project list (JSON). Projects you already have, matched by name, are left as they are.
          </Text>
        </VStack>
        {error ? <Banner status="error" title={error} collapsible={false} /> : null}
        <TextArea
          label="Project list"
          value={text}
          onChange={setText}
          rows={8}
          placeholder='[{ "name": "...", "goal": "...", "last_activity_on": "2026-12-30" }]'
          hasSpellCheck={false}
          hasAutoFocus
        />
        <HStack gap={2} hAlign="end">
          <Button label="Cancel" variant="ghost" onClick={onClose} />
          <Button
            label="Import projects"
            variant="primary"
            isLoading={pending}
            isDisabled={!text.trim()}
            onClick={() => run(() => importProjects(text))}
          />
        </HStack>
      </VStack>
    </Dialog>
  );
}
