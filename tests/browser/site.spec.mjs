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
            .locator(
              ["research", "labs"].includes(slug) ? "footer" : ".header nav",
            )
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
  "software/arf",
  "software/replaybook",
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
  await expect(page).toHaveURL(/\/software\/arf\/$/);
  await page.getByRole("link", { name: "Specifications", exact: true }).click();
  await expect(page).toHaveURL(/\/tags\/specifications\/$/);
  await page
    .getByRole("link", { name: "Clear tag selection", exact: true })
    .click();
  await expect(page).toHaveURL(/\/software\/projects\/$/);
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
    .getByRole("link", { name: "About", exact: true })
    .click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.goBack();
  await expect(page).toHaveURL("http://127.0.0.1:5191/");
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

for (const width of [320, 390, 768, 1024, 1254, 1440, 1920, 2560, 720]) {
  test(`illustrated homepage at ${width}px`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL,
      viewport: {
        width,
        height: width === 720 ? 450 : width === 1254 ? 1254 : 900,
      },
      deviceScaleFactor: width === 720 ? 2 : width === 390 ? 3 : 1,
    });
    const page = await context.newPage();
    const errors = [],
      waves = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("request", (r) => {
      if (/\/wave(-wide)?(-small)?\.webp$/.test(r.url()))
        waves.push(new URL(r.url()).pathname);
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    expect(waves).toEqual([
      width === 320 ? "/assets/wave-wide-small.webp" : "/assets/wave-wide.webp",
    ]);
    await expect(page.locator(".hero + #divisions")).toHaveCSS(
      "border-top-width",
      "0px",
    );
    await expect(page.locator(".hero")).toHaveCSS("width", width + "px");
    const links = (locator) =>
      page
        .locator(locator)
        .evaluateAll((items) => items.map((a) => a.getAttribute("href")));
    const divisions = [
      "/software/",
      "https://research.getmoist.dev/",
      "https://scrapyard.getmoist.dev/",
    ];
    expect(await links(".header nav a")).toEqual([
      ...divisions,
      "/flounders/",
      "/about/",
    ]);
    expect(await links(".division-grid a")).toEqual(divisions);
    expect(await links(".hero-links a")).toEqual([
      "#divisions",
      "https://github.com/ducks",
    ]);
    for (const theme of ["dark", "light"]) {
      if (theme === "light") await page.locator(".theme-toggle").click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      expect(
        await page.evaluate(() =>
          [...document.images].every(
            (i) => i.naturalWidth && i.width && i.height,
          ),
        ),
      ).toBe(true);
      expect(
        await page
          .locator("h1")
          .evaluate((h) =>
            Math.round(
              h.clientHeight / parseFloat(getComputedStyle(h).lineHeight),
            ),
          ),
      ).toBe(2);
      expect(
        await page
          .locator(".division-grid h3, .division-grid p")
          .evaluateAll((items) =>
            items.every(
              (e) =>
                e.clientHeight <
                parseFloat(getComputedStyle(e).lineHeight) * 1.5,
            ),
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
        path: `artifacts/refresh-${theme}-${width}.png`,
        scale: "css",
        fullPage: true,
      });
    }
    await page.locator(".hero-links a").first().focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#divisions")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.locator(".division-grid a").first()).toBeFocused();
    expect(errors).toEqual([]);
    await context.close();
  });
}

test("Software stays active through the catalog, aliases and tags", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".work-row").first().click();
  await expect(page).toHaveURL(/\/software\/claux\/$/);
  const active = page.locator(".header nav [aria-current]");
  await expect(active).toHaveText("Software");
  await page.goto("/work/arf/#example");
  await expect(page).toHaveURL(/\/software\/arf\/#example$/);
  await expect(active).toHaveText("Software");
  await page.getByRole("link", { name: "Specifications", exact: true }).click();
  await expect(active).toHaveText("Software");
  await page.goto("/work/");
  await expect(page).toHaveURL(/\/software\/projects\/$/);
  await expect(active).toHaveText("Software");
  await page.locator('.header nav a[href="/about/"]').click();
  await expect(active).toHaveText("About");
});

test("The drop falls through the logo and re-enters from above", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const logos = page.locator(".wordmark");
  for (const logo of await logos.all()) {
    await logo.scrollIntoViewIfNeeded();
    const frame = logo.locator(".brand-drop");
    const drop = frame.locator("path").first();
    await expect(frame).toHaveCSS("overflow", "hidden");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await logo.hover();
    await expect(drop).toHaveCSS("animation-name", "none");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(drop).toHaveCSS("animation-name", "rainfall");
    const box = await frame.boundingBox();
    const logoBox = await logo.boundingBox();
    async function sample(phase) {
      await frame.evaluate((svg, t) => {
        for (const anim of svg.getAnimations({ subtree: true })) {
          anim.pause();
          anim.currentTime = anim.effect.getTiming().duration * t;
        }
      }, phase);
      return drop.boundingBox();
    }
    expect((await sample(0.35)).y).toBeGreaterThan(box.y + box.height);
    const above = await sample(0.39);
    expect(above.y + above.height).toBeLessThan(box.y);
    const entering = await sample(0.5);
    expect(entering.y).toBeLessThan(box.y);
    expect(entering.y + entering.height).toBeGreaterThan(box.y);
    expect((await sample(0.8)).y).toBeGreaterThanOrEqual(box.y);
    expect(await logo.boundingBox()).toEqual(logoBox);
    await page.mouse.move(0, 0);
    await expect(drop).toHaveCSS("animation-name", "none");
  }
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(logos.first()).toBeFocused();
  await expect(logos.first().locator(".brand-drop path").first()).toHaveCSS(
    "animation-name",
    "rainfall",
  );
});
