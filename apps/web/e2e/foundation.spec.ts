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
