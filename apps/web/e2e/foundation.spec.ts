import { expect, test } from "@playwright/test";

const password = "correct-horse-battery-staple";

test("signed-out visitors are sent to sign in", async ({ page }) => {
  await page.goto("/settings");
  await expect(page).toHaveURL(/\/login\?next=%2Fsettings/);
  await expect(page.getByRole("heading", { name: "Personal OS" })).toBeVisible();
});

test("wrong password shows one generic error", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("nobody@example.test");
  await page.getByLabel("Password").fill("not-the-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("That email and password don't match an account.")).toBeVisible();
});

test("sign up, see the dashboard, edit settings, sign out", async ({ page }, info) => {
  const email = `e2e-${info.project.name}-${Date.now()}@example.test`;

  await page.goto("/login");
  await page.getByRole("radio", { name: "Create account" }).click();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();

  // Dashboard with real empty states
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { level: 1, name: "Overview" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "No projects yet" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Nothing waiting for you" })).toBeVisible();

  // Quick capture opens from the keyboard and is honest that it can't save yet
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("heading", { name: "Quick capture" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save capture" })).toBeDisabled();
  await page.getByRole("button", { name: "Close" }).click();

  // Settings: profile save goes through the server action and RLS
  await page.goto("/settings");
  const name = page.getByLabel("Display name");
  await expect(name).toHaveValue(email.split("@")[0]!);
  await name.fill("Abhijit E2E");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Profile saved").first()).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Display name")).toHaveValue("Abhijit E2E");

  // Sign out returns to the login page and protects the app again
  await page.goto("/");
  const signOut = page.getByRole("button", { name: "Sign out" }).or(page.getByRole("link", { name: "Sign out" }));
  if (!(await signOut.first().isVisible())) {
    await page
      .getByRole("button", { name: /menu|navigation/i })
      .first()
      .click();
  }
  await signOut.first().click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/");
  await expect(page).toHaveURL(/\/login/);
});

test("import projects, filter by status, edit and delete one", async ({ page }, info) => {
  const day = (ago: number) => new Date(Date.now() - ago * 86_400_000).toISOString().slice(0, 10);
  const list = [
    { name: "Active one", goal: "Being built", progress: 40, last_activity_on: day(2) },
    { name: "Shipped one", goal: "Out there", is_live: true, url: "https://example.com", last_activity_on: day(90) },
    { name: "Resting one", goal: "On pause", last_activity_on: day(15) },
    { name: "Old one", goal: "Forgotten", last_activity_on: day(60) },
  ];

  await page.goto("/login");
  await page.getByRole("radio", { name: "Create account" }).click();
  await page.getByLabel("Email").fill(`e2e-projects-${info.project.name}-${Date.now()}@example.test`);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL("/");

  await page.goto("/projects");
  await expect(page.getByRole("heading", { name: "No projects yet" })).toBeVisible();

  // A bad list says what is wrong and adds nothing
  await page.getByRole("button", { name: "Import list" }).click();
  await page.getByLabel("Project list").fill(JSON.stringify([list[0], { name: "No goal" }]));
  await page.getByRole("button", { name: "Import projects" }).click();
  await expect(page.getByText("Project 2: Goal is required")).toBeVisible();
  await page.getByLabel("Project list").fill(JSON.stringify(list));
  await page.getByRole("button", { name: "Import projects" }).click();
  await expect(page.getByText("4 projects added").first()).toBeVisible();

  // Each status tab shows only its own project
  for (const [tab, name] of [
    ["In progress", "Active one"],
    ["Live", "Shipped one"],
    ["At rest", "Resting one"],
    ["Stale", "Old one"],
  ] as const) {
    await page
      .getByRole("button", { name: new RegExp(`^${tab}`) })
      .or(page.getByRole("tab", { name: new RegExp(`^${tab}`) }))
      .click();
    await expect(page.getByRole("heading", { level: 2 })).toHaveText([name]);
  }

  // Edit: marking the old one live moves it out of Stale
  await page.getByRole("button", { name: "Edit Old one" }).click();
  await page.getByLabel("Next task").fill("Announce it");
  await page.getByRole("switch", { name: "Live" }).click();
  await page.getByRole("button", { name: "Save project" }).click();
  await expect(page.getByRole("heading", { name: "Nothing here: Stale" })).toBeVisible();

  // Delete asks first
  await page.reload();
  await expect(page.getByText("Announce it")).toBeVisible();
  await page.getByRole("button", { name: "Edit Old one" }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.getByRole("button", { name: "Delete project" }).click();
  await expect(page.getByRole("heading", { name: "Old one", exact: true })).toBeHidden();

  // The Overview lists what is in progress
  await page.goto("/");
  await expect(page.getByText("Active one")).toBeVisible();
  await expect(page.getByText("Resting one")).toBeHidden();
});
