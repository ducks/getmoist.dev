import { chromium } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 240, height: 80 },
    deviceScaleFactor: 2,
  });
  await page.goto(
    pathToFileURL(resolve("static/assets/flounder-badge.svg")).href,
  );
  await page.screenshot({
    path: "static/assets/flounder-badge.png",
    omitBackground: true,
  });
} finally {
  await browser.close();
}
