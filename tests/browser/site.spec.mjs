import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const width of [320, 390, 768, 1440]) {
  for (const slug of [
    "",
    "software",
    "research",
    "labs",
    "about",
    "flounders",
  ]) {
    test(`${width} /${slug}: responsive, keyboard and accessibility`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      const failed = [];
      page.on("response", (r) => {
        if (r.status() >= 400) failed.push(r.url());
      });
      await page.goto(slug ? `/${slug}/` : "/");
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(
        page
          .getByRole("navigation", { name: "Main navigation" })
          .getByRole("link", { name: "Flounders", exact: true }),
      ).toHaveAttribute("href", "/flounders/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("link", { name: "Skip to content" }),
      ).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.locator("#main")).toBeFocused();
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
      if (slug)
        await expect(
          page
            .getByRole("navigation", { name: "Main navigation" })
            .locator('[aria-current="page"]'),
        ).toHaveAttribute("href", `/${slug}/`);
      expect(failed).toEqual([]);
      await page.goto(slug ? `/${slug}/` : "/");
      await page.screenshot({
        path: `artifacts/${slug || "home"}-dark-${width}.png`,
        fullPage: true,
      });
    });
  }
}
for (const slug of [
  "",
  "software",
  "research",
  "labs",
  "about",
  "work/arf",
  "work/replaybook",
  "tags/specifications",
  "flounders",
]) {
  test(`light theme /${slug}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(slug ? `/${slug}/` : "/");
    await page.getByRole("button", { name: "Use light theme" }).click();
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `artifacts/${slug.replaceAll("/", "-") || "home"}-light-390.png`,
      fullPage: true,
    });
  });
}
test("fixed identity, no-JS navigation, local resources and real 404", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const hosts = new Set();
  page.on("request", (r) => hosts.add(new URL(r.url()).hostname));
  await page.goto("http://127.0.0.1:5191/");
  await expect(page.locator("#hero-heading")).toHaveText("Fully Immersed.");
  await expect(page).toHaveTitle("Moist - Fully Immersed.");
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Software", exact: true })
    .click();
  await page.getByRole("link", { name: "ARF", exact: true }).first().click();
  await expect(page).toHaveURL(/\/work\/arf\/$/);
  await page.getByRole("link", { name: "Specifications", exact: true }).click();
  await expect(page).toHaveURL(/\/tags\/specifications\/$/);
  await page
    .getByRole("link", { name: "Clear tag selection", exact: true })
    .click();
  await expect(page).toHaveURL(/\/work\/$/);
  await page
    .getByRole("link", { name: "Portable resumes", exact: true })
    .click();
  await expect(page.getByRole("link", { name: "SRG ↗" })).toBeVisible();
  expect([...hosts]).toEqual(["127.0.0.1"]);
  expect((await page.goto("http://127.0.0.1:5191/missing")).status()).toBe(404);
  await expect(page.getByRole("link", { name: "Back to Moist" })).toBeVisible();
  await context.close();
});
test("theme choice persists and works with blocked storage", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Use light theme" }).focus();
  await page.keyboard.press("Enter");
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Research", exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw Error("blocked");
    };
    Storage.prototype.setItem = () => {
      throw Error("blocked");
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Use light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
test("research evidence and conceptual relationships are reachable", async ({
  page,
}) => {
  await page.goto("/software/");
  await page.getByRole("link", { name: "How the work relates" }).click();
  await expect(page).toHaveURL(/#agent-landscape$/);
  await page
    .getByRole("link", { name: "Return on Inference", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "The method", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Methodology & evidence" }),
  ).toHaveAttribute("href", /github.com\/ducks\/roi/);
});
