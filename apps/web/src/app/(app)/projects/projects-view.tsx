"use client";

import { useState } from "react";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Text } from "@astryxdesign/core/Text";
import type { Project } from "@personal-os/shared";
import { Pencil, Plus } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { PROJECT_STATUSES, lastWorkedOn, projectStatus, type ProjectStatus } from "@/lib/projects";
import { ImportDialog, ProjectDialog } from "./project-dialogs";

type Filter = "all" | ProjectStatus;

export function ProjectsView({ projects, today }: { projects: Project[]; today: string }) {
  const [filter, setFilter] = useState<Filter>("all");
  // The project being edited, "new" for the add form, or null when closed.
  const [editing, setEditing] = useState<Project | "new" | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const withStatus = projects.map((project) => ({ project, status: projectStatus(project, today) }));
  const visible = withStatus.filter((p) => filter === "all" || p.status === filter);
  const count = (id: ProjectStatus) => withStatus.filter((p) => p.status === id).length;
  const selected = PROJECT_STATUSES.find((s) => s.id === filter);

  return (
    <VStack gap={6}>
      <HStack gap={4} hAlign="between" vAlign="start" wrap="wrap">
        <PageHeader
          title="Projects"
          description="What each project is for, how far along it is, and what comes next."
        />
        <HStack gap={2}>
          <Button label="Import list" onClick={() => setImportOpen(true)} />
          <Button
            label="Add project"
            variant="primary"
            icon={<Icon icon={Plus} size="sm" />}
            onClick={() => setEditing("new")}
          />
        </HStack>
      </HStack>

      {projects.length === 0 ? (
        <Card padding={8}>
          <EmptyState
            headingLevel={2}
            title="No projects yet"
            description="Add your first project, or import a list to add several at once."
          />
        </Card>
      ) : (
        <>
          <TabList value={filter} onChange={(v) => setFilter(v as Filter)} hasDivider edge="outsetStart">
            <Tab value="all" label="All" endContent={<Badge label={projects.length} />} />
            {PROJECT_STATUSES.map((s) => (
              <Tab key={s.id} value={s.id} label={s.label} endContent={<Badge label={count(s.id)} />} />
            ))}
          </TabList>
          {visible.length ? (
            <Grid columns={{ minWidth: 300, repeat: "fill" }} gap={4}>
              {visible.map(({ project, status }) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  status={status}
                  today={today}
                  onEdit={() => setEditing(project)}
                />
              ))}
            </Grid>
          ) : (
            <Card padding={8}>
              <EmptyState headingLevel={2} title={`Nothing here: ${selected?.label}`} description={selected?.meaning} />
            </Card>
          )}
        </>
      )}

      {editing ? (
        <ProjectDialog
          key={editing === "new" ? "new" : editing.id}
          project={editing === "new" ? null : editing}
          today={today}
          onClose={() => setEditing(null)}
        />
      ) : null}
      {importOpen ? <ImportDialog onClose={() => setImportOpen(false)} /> : null}
    </VStack>
  );
}

function ProjectCard({
  project,
  status,
  today,
  onEdit,
}: {
  project: Project;
  status: ProjectStatus;
  today: string;
  onEdit: () => void;
}) {
  const { label, dot, meaning } = PROJECT_STATUSES.find((s) => s.id === status)!;
  return (
    <Card padding={5} height="100%">
      <VStack gap={4} height="100%" vAlign="between">
        <VStack gap={4}>
          <HStack gap={2} hAlign="between" vAlign="center">
            <HStack gap={2} vAlign="center">
              <StatusDot variant={dot} label={label} tooltip={meaning} />
              <Text type="supporting" color="secondary">
                {label}
              </Text>
            </HStack>
            <Button
              label={`Edit ${project.name}`}
              icon={<Icon icon={Pencil} size="sm" />}
              variant="ghost"
              size="sm"
              isIconOnly
              onClick={onEdit}
            />
          </HStack>
          <VStack gap={1}>
            <Heading level={2}>{project.name}</Heading>
            <Text color="secondary">{project.goal}</Text>
          </VStack>
          {project.next_task ? (
            <VStack gap={0.5}>
              <Text type="supporting" color="secondary">
                Next task
              </Text>
              <Text>{project.next_task}</Text>
            </VStack>
          ) : null}
        </VStack>
        <VStack gap={3}>
          {project.progress === null ? (
            <Text type="supporting" color="secondary">
              Progress not set
            </Text>
          ) : (
            <ProgressBar label="Progress" value={project.progress} hasValueLabel />
          )}
          <HStack gap={2} hAlign="between" vAlign="center">
            <Text type="supporting" color="secondary">
              {lastWorkedOn(project.last_activity_on, today)}
            </Text>
            {project.url ? (
              <Link href={project.url} type="supporting" isExternalLink label={`Open ${project.name}`}>
                Open
              </Link>
            ) : null}
          </HStack>
        </VStack>
      </VStack>
    </Card>
  );
}
