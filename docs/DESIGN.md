# Design system

Three sources, each with one job:

1. **Astryx** (`@astryxdesign/core`) supplies every component and the layout primitives. Conventions are in `apps/web/.claude/CLAUDE.md` (written by `astryx init`): start pages from Astryx templates, no raw `div`s, read a component's props with `pnpm exec astryx component <Name>`, style through props, then token-backed Tailwind utilities, never raw hex.
2. **Hallmark** ([usehallmark.com](https://www.usehallmark.com), [repo](https://github.com/nutlope/hallmark)) supplies the material. We use its **Dusk** theme under Hallmark's _app screen_ rules: the theme lends palette, faces and radius only, never layout or ornament. Accent marks the primary action, the current selection and state, nothing else. Every data region has loading, empty, error and full states. No eyebrow labels, no tracked-caps labels, no invented figures.
3. **21st.dev** supplied the sidebar structure: grouped destinations, collapsible rail, account items pinned to the bottom, quick action at the top ([Dashboard Sidebar](https://21st.dev/@arunjdass/components/dashboard-sidebar)). It is rebuilt with Astryx `SideNav`, not copied.

## The Dusk theme

`apps/web/src/themes/dusk/duskTheme.ts` extends Astryx's neutral theme with Hallmark Dusk's tokens (converted from OKLCH):

| Role                | Token                        | Value                  |
| ------------------- | ---------------------------- | ---------------------- |
| Page                | `--color-background-body`    | `#0e1017`              |
| Panels, sidebar     | `--color-background-surface` | `#151820`              |
| Cards, popovers     | `--color-background-card`    | `#1e212a`              |
| Ink                 | `--color-text-primary`       | `#f4f1ed`              |
| Secondary ink       | `--color-text-secondary`     | `#caced4`              |
| Rule                | `--color-border`             | `#2a2e36`              |
| Signal (periwinkle) | `--color-accent`             | `#a0b0f4` on `#0f1223` |

Faces: Wix Madefor Text (body) and Wix Madefor Display 500 (headings), self-hosted with `@fontsource-variable` and wired through `dusk.fonts.css`. Type scale 14px base, ratio 1.15 (Hallmark's app range). Dark only.

After changing the theme source, rebuild it:

```bash
cd apps/web
pnpm exec astryx theme build src/themes/dusk/duskTheme.ts
pnpm exec astryx doctor --built .
```

Known doctor notes: `global-error.tsx` uses plain HTML on purpose (it renders when the root layout, and so the theme, has failed), and `globals.css` is the required Tailwind-to-Astryx bridge.
