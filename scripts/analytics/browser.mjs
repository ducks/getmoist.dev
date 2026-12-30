import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";

const fixtures = "artifacts/analytics";
const hosts = JSON.parse(readFileSync("data/analytics.json"));
const collector = "https://stats.getmoist.dev";
const root = fixtures + "/public";
mkdirSync(root, { recursive: true });
const browser = await chromium.launch();
async function exercise(host, origin, failure = null) {
  writeFileSync(
    root + "/index.html",
    '<head><title>Test</title></head><body><a href="#ok">Read</a></body>',
  );
  execFileSync("python3", [
    fixtures + "/install.py",
    root,
    "--production",
    "--hostname",
    host,
  ]);
  const html = readFileSync(root + "/index.html", "utf8");
  const page = await browser.newPage();
  const hits = [],
    errors = [];
  let loads = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (req.isNavigationRequest())
      return route.fulfill({
        contentType: "text/html",
        headers: {
          "Content-Security-Policy": `default-src 'self'; script-src 'self' ${collector}; connect-src ${collector}; img-src ${collector}`,
        },
        body: html.replace(
          "</head>",
          html.match(/<script.*?<\/script>/)[0] + "</head>",
        ),
      });
    if (url.pathname === "/gpd-analytics.js")
      return route.fulfill({ path: root + url.pathname });
    if (url.href === collector + "/count.js") {
      loads++;
      return failure === "client"
        ? route.abort()
        : route.fulfill({ path: fixtures + "/count.js" });
    }
    if (url.origin === collector && url.pathname === "/count") {
      hits.push({ data: url.searchParams, origin: req.headers().origin });
      return failure === "count"
        ? route.abort()
        : route.fulfill({ status: 204 });
    }
    return route.abort();
  });
  await page.goto(origin + "/?secret=hidden&utm_source=release#private");
  await page.getByText("Read").click();
  assert.equal(new URL(page.url()).hash, "#ok");
  const production = origin === "https://" + host;
  assert.equal(loads, production ? 1 : 0);
  if (production && failure !== "client") {
    await page.evaluate(() => {
      for (const path of [
        "/?filter=hidden",
        "/docs/",
        "/docs/?search=hidden",
        "/",
      ]) {
        history.pushState({}, "", path);
        document.dispatchEvent(new Event("htmx:pushedIntoHistory"));
        document.dispatchEvent(new Event("htmx:afterSwap"));
      }
    });
    await page.waitForFunction(() => location.pathname === "/");
    for (let i = 0; i < 50 && hits.length < 3; i++)
      await page.waitForTimeout(20);
    assert.deepEqual(
      hits.map((h) => h.data.get("p")),
      [host + "/", host + "/docs/", host + "/"],
    );
    assert.equal(hits[0].data.get("q"), "utm_source=release");
    for (const hit of hits) {
      assert.equal(hit.origin, origin);
      assert.doesNotMatch(hit.data.toString(), /hidden|private/);
      assert.ok(!hit.data.has("s"));
    }
  } else assert.equal(hits.length, 0);
  assert.deepEqual(errors, []);
  await page.close();
}
try {
  for (const host of Object.keys(hosts))
    await exercise(host, "https://" + host);
  for (const url of [
    "http://localhost:5190",
    "https://preview.getmoist.dev",
    "https://getmoist.dev:8888",
  ])
    await exercise("getmoist.dev", url);
  for (const failure of ["client", "count"])
    await exercise("getmoist.dev", "https://getmoist.dev", failure);
  console.log("Origin, CSP, navigation, privacy and outage checks passed");
} finally {
  await browser.close();
}
