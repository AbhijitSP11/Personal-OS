import { describe, expect, it } from "vitest";
import { lastWorkedOn, projectStatus, todayIn } from "./projects";

const today = "2026-12-30";
const status = (last_activity_on: string, is_live = false) => projectStatus({ last_activity_on, is_live }, today);

describe("projectStatus", () => {
  it("is in progress under 7 days", () => {
    expect(status("2026-12-30")).toBe("in_progress");
    expect(status("2026-12-24")).toBe("in_progress");
  });
  it("is at rest from 7 to 30 days", () => {
    expect(status("2026-12-23")).toBe("at_rest");
    expect(status("2026-11-30")).toBe("at_rest");
  });
  it("is stale over 30 days", () => {
    expect(status("2026-11-29")).toBe("stale");
  });
  it("is live when deployed, however old", () => {
    expect(status("2025-01-01", true)).toBe("live");
  });
});

describe("dates", () => {
  it("uses the user's own day", () => {
    const now = new Date("2026-12-30T20:00:00Z");
    expect(todayIn("Asia/Kolkata", now)).toBe("2026-12-31");
    expect(todayIn("Mars/Base", now)).toBe("2026-12-30");
  });
  it("says when a project was last worked on", () => {
    expect(lastWorkedOn("2026-12-30", today)).toBe("Worked on today");
    expect(lastWorkedOn("2026-12-28", today)).toBe("Worked on 2 days ago");
    expect(lastWorkedOn("2026-09-17", today)).toBe("Last worked on 17 Sept 2026");
  });
});
