"use client";

import { useState } from "react";
import { Dialog } from "@astryxdesign/core/Dialog";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Button } from "@astryxdesign/core/Button";

/**
 * Quick capture shell. Phase 1 has nowhere to store a capture yet: ideas and
 * tasks arrive in Phase 2, so the save button stays disabled and says why
 * rather than pretending to save.
 */
export function QuickCapture({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const [text, setText] = useState("");
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} width={560} purpose="form" padding={6}>
      <VStack gap={4}>
        <VStack gap={1}>
          <Heading level={2}>Quick capture</Heading>
          <Text color="secondary">
            Jot an idea or a task without leaving the page. Saving arrives with Idea Lab in phase 2, so for now nothing
            you type here is stored.
          </Text>
        </VStack>
        <TextArea
          label="What's on your mind?"
          isLabelHidden
          value={text}
          onChange={setText}
          placeholder="What's on your mind?"
          hasAutoFocus
        />
        <HStack gap={2} hAlign="end">
          <Button label="Close" variant="ghost" onClick={() => onOpenChange(false)} />
          <Button label="Save capture" variant="primary" isDisabled tooltip="Saving arrives with Idea Lab in phase 2" />
        </HStack>
      </VStack>
    </Dialog>
  );
}
