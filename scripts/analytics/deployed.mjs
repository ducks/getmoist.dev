// Only GET the document and two scripts. Chromium never talks to the network.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const hosts = JSON.parse(readFileSync("data/analytics.json"));
const stats = "https://stats.getmoist.dev";
async function capture(url) {
  const res = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(res.status, 200, url);
  const headers = {};
  for (const name of [
    "content-type",
    "content-security-policy",
    "referrer-policy",
    "cross-origin-resource-policy",
  ]) {
    if (res.headers.has(name)) headers[name] = res.headers.get(name);
  }
  return { headers, body: await res.text() };
}
const client = await capture(stats + "/count.js");
const browser = await chromium.launch();
async function verify(host, path) {
  const origin = "https://" + host;
  const responses = new Map([
    [origin + path, await capture(origin + path)],
    [origin + "/gpd-analytics.js", await capture(origin + "/gpd-analytics.js")],
    [stats + "/count.js", client],
  ]);
  const page = await browser.newPage({ serviceWorkers: "block" });
  const hits = [];
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (responses.has(url.href)) return route.fulfill(responses.get(url.href));
    if (url.origin === stats && url.pathname === "/count") {
      hits.push(url.searchParams.get("p"));
      return route.fulfill({ status: 204 });
    }
    return route.abort();
  });
  await page.goto(origin + path);
  for (let i = 0; !hits.length && i < 50; i++) await page.waitForTimeout(20);
  assert.deepEqual(hits, [host + path], origin + path);
  await page.close();
  console.log(host + path, "one intercepted pageview");
}
try {
  for (const host of Object.keys(hosts)) await verify(host, "/");
  for (const [host, path] of [
    ["getmoist.dev", "/about/"],
    ["research.getmoist.dev", "/research/bloodwork/"],
    ["research.getmoist.dev", "/bloodwork/"],
    ["research.getmoist.dev", "/rattle/"],
    ["berth.getmoist.dev", "/docs/"],
  ])
    await verify(host, path);
} finally {
  await browser.close();
}
