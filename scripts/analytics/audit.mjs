import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const hosts = JSON.parse(readFileSync("data/analytics.json"));
const endpoint = "https://stats.getmoist.dev/count";
const hashes = readFileSync("scripts/analytics/fixtures.sh", "utf8");
async function get(url) {
  const res = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(res.status, 200, url);
  return res.text();
}
function verify(source, name) {
  const hash = createHash("sha256").update(source).digest("hex");
  assert.ok(
    hashes.includes(hash + " " + name),
    "unexpected " + name + " digest",
  );
}
async function check(host, [repo, output]) {
  const origin = "https://" + host;
  const html = await get(origin + "/");
  assert.equal(
    html.split("gpd-analytics.js").length,
    2,
    "missing or duplicate loader",
  );
  assert.ok(
    html.includes(
      `<script defer src="/gpd-analytics.js" data-gpd-host="${host}" data-endpoint="${endpoint}" data-hostname="true"></script>`,
    ),
    "unexpected analytics configuration",
  );
  assert.ok(!html.includes("data-goatcounter="), "legacy tracker");
  verify(await get(origin + "/gpd-analytics.js"), "gpd-analytics.js");
  console.log(host, repo, output, "OK");
}
const jobs = Object.entries(hosts).map(([host, project]) => [
  host,
  check(host, project),
]);
jobs.push([
  "collector",
  get(endpoint + ".js").then((s) => verify(s, "count.js")),
]);
await Promise.all(
  jobs.map(async ([host, job]) => {
    try {
      await job;
    } catch (e) {
      console.error(host, e.cause?.message || e.message);
      process.exitCode = 1;
    }
  }),
);
