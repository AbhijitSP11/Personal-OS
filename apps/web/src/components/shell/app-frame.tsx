"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AppShell } from "@astryxdesign/core/AppShell";
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { TopNav } from "@astryxdesign/core/TopNav";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/Stack";
import { Icon } from "@astryxdesign/core/Icon";
import { NAV_SECTIONS } from "@personal-os/shared";
import { Plus, LogOut, Orbit } from "lucide-react";
import { NAV_ICONS, NAV_GROUPS, sectionFor } from "./nav";
import { QuickCapture } from "./quick-capture";
import { signOut } from "@/app/login/actions";

type Props = { displayName: string; children: React.ReactNode };

export function AppFrame({ displayName, children }: Props) {
  const pathname = usePathname();
  const current = sectionFor(pathname);
  const [captureOpen, setCaptureOpen] = useState(false);

  // Cmd/Ctrl+K opens quick capture (BRD §12.3 global interactions).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCaptureOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const byId = Object.fromEntries(NAV_SECTIONS.map((s) => [s.id, s]));

  return (
    <>
      <AppShell
        variant="section"
        sideNav={
          <SideNav
            collapsible
            header={<SideNavHeading heading="Personal OS" icon={<Icon icon={Orbit} size="sm" />} headingHref="/" />}
            topContent={
              <Button
                label="Quick capture"
                icon={<Icon icon={Plus} size="sm" />}
                variant="secondary"
                width="100%"
                onClick={() => setCaptureOpen(true)}
                tooltip="Ctrl K or ⌘ K"
              />
            }
            footer={
              <SideNavSection title="Account" isHeaderHidden>
                <SideNavItem
                  label="Settings"
                  icon={NAV_ICONS.settings}
                  href="/settings"
                  isSelected={current.id === "settings"}
                />
                <SideNavItem label="Sign out" icon={LogOut} onClick={() => void signOut()} />
              </SideNavSection>
            }
          >
            {NAV_GROUPS.map((group) => (
              <SideNavSection key={group.title} title={group.title}>
                {group.ids.map((id) => {
                  const s = byId[id]!;
                  return (
                    <SideNavItem
                      key={id}
                      label={s.label}
                      icon={NAV_ICONS[id]}
                      href={s.href}
                      isSelected={current.id === id}
                    />
                  );
                })}
              </SideNavSection>
            ))}
          </SideNav>
        }
        topNav={
          <TopNav
            label="Page"
            startContent={
              <Breadcrumbs>
                <BreadcrumbItem href="/">Personal OS</BreadcrumbItem>
                <BreadcrumbItem isCurrent>{current.label}</BreadcrumbItem>
              </Breadcrumbs>
            }
            endContent={
              <HStack gap={2} vAlign="center">
                <Button label={displayName} variant="ghost" href="/settings" />
              </HStack>
            }
          />
        }
      >
        {children}
      </AppShell>
      <QuickCapture isOpen={captureOpen} onOpenChange={setCaptureOpen} />
    </>
  );
}
