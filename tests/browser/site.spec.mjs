import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const [name, width, height] of [
  ["mobile", 390, 844],
  ["small-mobile", 320, 740],
  ["tablet", 768, 1024],
  ["desktop", 1440, 1000],
]) {
  for (const slug of ["", "work", "about", "flounders"]) {
    test(`${name} /${slug}: layout, accessibility and keyboard`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      const failed = [];
      page.on("response", (response) => {
        if (response.status() >= 400) failed.push(response.url());
      });
      const response = await page.goto(slug ? `/${slug}/` : "/");
      expect(response.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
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
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
      if (!slug)
        expect(
          await page
            .locator("html")
            .evaluate((el) => getComputedStyle(el).scrollBehavior),
        ).toBe("auto");
      else
        await expect(
          page.getByRole("navigation").locator('[aria-current="page"]'),
        ).toHaveAttribute("href", `/${slug}/`);
      expect(failed).toEqual([]);
      // Clear keyboard focus and the fragment before a representative screenshot.
      await page.goto(slug ? `/${slug}/` : "/");
      await page.screenshot({
        path: `artifacts/${slug || "home"}-${name}.png`,
        fullPage: true,
      });
    });
  }
}
test("normal document navigation works without JavaScript, including direct links and back", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const hosts = new Set();
  page.on("request", (request) => hosts.add(new URL(request.url()).hostname));
  await page.goto("http://127.0.0.1:5191/");
  await expect(page.locator("#hero-heading")).toHaveText("StayHydrated.");
  await page.getByRole("link", { name: "Explore our work" }).click();
  await expect(page).toHaveURL(/\/work\/$/);
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "About", exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.reload();
  await expect(page).toHaveTitle("About - Moist");
  await page.goBack();
  await expect(page).toHaveURL(/\/work\/$/);
  expect([...hosts]).toEqual(["127.0.0.1"]);
  const response = await page.goto("http://127.0.0.1:5191/missing");
  expect(response.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Back to Moist" })).toBeVisible();
  await context.close();
});

for (const width of [390, 1440]) {
  for (const slug of ["", "work", "about", "flounders"]) {
    test(`blue dark theme ${width} /${slug}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
      await page.goto(slug ? `/${slug}/` : "/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await expect(
        page.getByRole("button", { name: "Use light theme" }),
      ).toHaveAttribute("aria-pressed", "true");
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
      await page.screenshot({
        path: `artifacts/${slug || "home"}-dark-${width}.png`,
        fullPage: true,
      });
    });
  }
}
test("keyboard theme choice persists across navigation and overrides system preference", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Use dark theme" });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Work", exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Use light theme" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Use light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
test("theme remains usable when local storage is unavailable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error("blocked");
    };
    Storage.prototype.setItem = () => {
      throw new Error("blocked");
    };
  });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Use dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("catalog navigation stays local and works without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:5191/work/");
  await page.getByRole("link", { name: "ARF", exact: true }).click();
  await expect(page).toHaveURL("http://127.0.0.1:5191/work/arf/");
  await page.getByRole("link", { name: "Specifications", exact: true }).click();
  await expect(page).toHaveURL("http://127.0.0.1:5191/tags/specifications/");
  await page.getByRole("link", { name: "JOBL", exact: true }).click();
  await expect(page).toHaveURL("http://127.0.0.1:5191/work/jobl/");
  await expect(
    page
      .getByRole("link", { name: "GitHub", exact: true })
      .filter({ hasNot: page.locator("nav") }),
  ).not.toHaveCount(0);
  await context.close();
});

for (const width of [390, 1440]) {
  for (const path of ["work/arf", "tags", "tags/specifications"]) {
    test(`catalog ${path} at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/${path}/`);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
      await page.screenshot({
        path: `artifacts/${path.replaceAll("/", "-")}-${width}.png`,
        fullPage: true,
      });
    });
  }
}

for (const width of [320, 768, 1440]) {
  test(`random tagline fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const heading = page.locator("#hero-heading > span");
    const initial = await heading.allTextContents();
    expect([
      "Fully",
      "Extremely",
      "Absolutely",
      "Thoroughly",
      "Completely",
      "Profoundly",
    ]).toContain(initial[0]);
    expect([
      "Immersed.",
      "Drenched.",
      "Sopping.",
      "Saturated.",
      "Soaked.",
      "Hydrated.",
    ]).toContain(initial[1]);
    await expect(page).toHaveTitle("Moist - Stay Hydrated.");
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "Moist - Stay Hydrated.",
    );
    await page.addInitScript(() => {
      const values = new URLSearchParams(location.search)
        .get("random")
        ?.split(",")
        .map(Number);
      if (values) Math.random = () => values.shift() ?? 0;
    });
    // Cover every word, including the widest combinations, with the real font.
    for (const first of [
      "Fully",
      "Extremely",
      "Absolutely",
      "Thoroughly",
      "Completely",
      "Profoundly",
    ]) {
      for (const second of [
        "Immersed",
        "Drenched",
        "Sopping",
        "Saturated",
        "Soaked",
        "Hydrated",
      ]) {
        const firstIndex = [
          "Fully",
          "Extremely",
          "Absolutely",
          "Thoroughly",
          "Completely",
          "Profoundly",
        ].indexOf(first);
        const secondIndex = [
          "Immersed",
          "Drenched",
          "Sopping",
          "Saturated",
          "Soaked",
          "Hydrated",
        ].indexOf(second);
        await page.goto(
          `/?random=${(firstIndex + 0.5) / 6},${(secondIndex + 0.5) / 6}`,
        );
        await page.evaluate(() => document.fonts.ready);
        await expect(heading).toHaveText([first, `${second}.`]);
        expect(
          await heading.evaluateAll((elements) =>
            elements.every((el) => el.scrollWidth <= el.clientWidth),
          ),
        ).toBe(true);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      }
    }
  });
}

test("refresh chooses again without tagline storage", async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => (window.name === "second-load" ? 0.99 : 0);
    Storage.prototype.getItem = () => {
      throw new Error("disabled");
    };
    Storage.prototype.setItem = () => {
      throw new Error("disabled");
    };
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator("#hero-heading > span")).toHaveText([
    "Fully",
    "Immersed.",
  ]);
  await page.evaluate(() => {
    window.name = "second-load";
  });
  await page.reload();
  await expect(page.locator("#hero-heading > span")).toHaveText([
    "Profoundly",
    "Hydrated.",
  ]);
  expect(errors).toEqual([]);
});

test("tag selection can be cleared without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:5191/tags/specifications/");
  await expect(page.locator('.catalog-tags [aria-current="page"]')).toHaveText(
    "Specifications",
  );
  const clear = page.getByRole("link", {
    name: "Clear tag selection",
    exact: true,
  });
  await clear.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("http://127.0.0.1:5191/work/");
  await expect(
    page.getByRole("link", { name: "Clear tag selection", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.locator(".work-entry").filter({ hasText: "BeanLedger" }),
  ).toBeVisible();
  await context.close();
});
