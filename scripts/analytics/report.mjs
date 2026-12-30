import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

const projects = Object.keys(
  JSON.parse(
    readFileSync(new URL("../../data/analytics.json", import.meta.url)),
  ),
);
const day = 86400000;
export function range(period, end = Date.now()) {
  if (!/^[1-9]\d{0,2}d$/.test(period)) throw Error("Expected 1d through 999d");
  const stop = Math.floor(end / day) * day;
  return {
    start: new Date(stop - parseInt(period) * day).toISOString(),
    end: new Date(stop - 3600000).toISOString(),
  };
}
async function request(route, params) {
  const token = process.env.GOATCOUNTER_TOKEN;
  if (!token) throw Error("Set GOATCOUNTER_TOKEN to a statistics-only key");
  const url = new URL("https://stats.getmoist.dev/api/v0/stats/" + route);
  url.search = new URLSearchParams(params);
  await delay(275);
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw Error("GoatCounter HTTP " + response.status);
  return response.json();
}
export async function report(window, filter, referrals = false, get = request) {
  const totals = new Map(projects.map((host) => [host, 0]));
  const pages = [],
    sources = new Map(),
    ids = new Set();
  while (true) {
    const query = { ...window, limit: 100 };
    if (ids.size) query.exclude_paths = [...ids].join(",");
    const result = await get("hits", query);
    for (const hit of result.hits) {
      if (!Number.isSafeInteger(hit.path_id) || ids.has(hit.path_id))
        throw Error("Invalid path pagination");
      ids.add(hit.path_id);
      const host = hit.path.replace(/^\//, "").split("/")[0];
      if (hit.event || !totals.has(host) || (filter && filter !== host))
        continue;
      totals.set(host, totals.get(host) + hit.count);
      pages.push([hit.path, hit.count]);
      if (referrals) {
        let offset = 0;
        while (true) {
          const { refs, more } = await get("hits/" + hit.path_id, {
            ...window,
            limit: 100,
            offset,
          });
          for (const ref of refs ?? []) {
            const key = host + " " + (ref.name || "(direct)");
            sources.set(key, (sources.get(key) || 0) + ref.count);
          }
          if (!more) break;
          if (!refs?.length) throw Error("Empty referral page");
          offset += refs.length;
        }
      }
    }
    if (!result.more) break;
    if (!result.hits.length) throw Error("Empty hit page");
  }
  const ranked = (rows) => [...rows].sort((a, b) => b[1] - a[1]);
  return {
    views: pages.reduce((n, p) => n + p[1], 0),
    projects: ranked(totals),
    pages: ranked(pages),
    referrals: ranked(sources),
  };
}
async function main() {
  const {
    positionals: [command = "summary", project],
    values: { period, until },
  } = parseArgs({
    allowPositionals: true,
    options: {
      until: { type: "string" },
      period: { type: "string", default: "7d" },
    },
  });
  if (!["summary", "projects", "project", "referrals"].includes(command))
    throw Error("Use summary, projects, project HOST or referrals");
  const host = projects.find(
    (h) => h === project || h === project + ".getmoist.dev",
  );
  if ((command === "project" || project) && !host)
    throw Error("Unknown project");
  if (
    until !== undefined &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(until) ||
      !Number.isFinite(Date.parse(until)) ||
      new Date(until).toISOString().slice(0, 10) !== until)
  )
    throw Error("Expected --until YYYY-MM-DD");
  const current = range(period, until ? Date.parse(until) : Date.now());
  const data = await report(current, host, command === "referrals");
  const output = { ...current, views: data.views };
  if (command === "projects") {
    const previous = await report(range(period, Date.parse(current.start)));
    const before = new Map(previous.projects);
    output.projects = data.projects.map(([host, views]) => ({
      host,
      views,
      previous: before.get(host),
      change: views - before.get(host),
    }));
  } else if (command === "referrals") output.referrals = data.referrals;
  else
    output.pages = command === "project" ? data.pages : data.pages.slice(0, 10);
  console.log(JSON.stringify(output, null, 2));
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
