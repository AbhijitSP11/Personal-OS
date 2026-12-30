# Development plan

Phases follow the Codex prompts in section 15 of the plan document. Each phase ships with migrations, RLS tests, loading, empty and error states, and docs, and stops for review before the next.

| Phase | Scope                                                                    | Status             |
| ----- | ------------------------------------------------------------------------ | ------------------ |
| 1     | Foundation: app shell, auth, profiles and settings, RLS, dashboard shell | Done (this branch) |
| 2     | Idea Lab, projects, milestones, tasks                                    | Next               |
| 3     | Knowledge Hub and Obsidian sync agent                                    |                    |
| 4     | AI agent framework with approvals                                        |                    |
| 5     | Life Planner and journal                                                 |                    |
| 6     | Finance and integrations                                                 |                    |
| 7     | Advanced intelligence and release hardening                              |                    |

The Projects page came early, ahead of the rest of phase 2: a list with goal, next task, progress and status. Milestones, tasks and subtasks are still phase 2 and build on the same `projects` table.

## Phase 1 limitations

- Dark mode only; the `theme` setting is stored but not offered.
- Quick capture is a shell with saving disabled until Phase 2.
- No hosted Supabase project or deployment target yet.
- Sign-in is email and password only.
