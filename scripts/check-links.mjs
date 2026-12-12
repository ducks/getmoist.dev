import { readdirSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const urls = new Set();
function scan(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) scan(path);
    else if (entry.name.endsWith(".html"))
      for (const [, href] of readFileSync(path, "utf8").matchAll(
        /href="(https:\/\/[^"#]+)(?:#[^"]*)?"/g,
      )) {
        const url = new URL(href.replaceAll("&amp;", "&"));
        if (url.hostname !== "getmoist.dev") urls.add(url.href);
      }
  }
}
scan("dist");
const queue = [...urls].sort();
const results = [];
await Promise.all(
  Array.from({ length: 3 }, async () => {
    while (queue.length) {
      const url = queue.shift();
      let result;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await fetch(url, {
            redirect: "follow",
            signal: AbortSignal.timeout(20000),
            headers: { "User-Agent": "Moist-site-link-check/1.0" },
          });
          result = {
            url,
            status: response.status,
            finalUrl: response.url,
            ok: response.ok,
          };
          await response.body?.cancel();
          if (response.status !== 429 && response.status < 500) break;
        } catch (error) {
          result = { url, ok: false, error: error.message };
        }
      }
      results.push(result);
      console.log(
        `${result.ok ? "PASS" : "FAIL"} ${result.status || result.error} ${url}`,
      );
    }
  }),
);
mkdirSync("artifacts", { recursive: true });
writeFileSync(
  "artifacts/external-links.json",
  JSON.stringify(
    {
      checkedAt: new Date().toISOString(),
      note: "HTTP reachability only; remote fragments and service functionality are not verified.",
      results: results.sort((a, b) => a.url.localeCompare(b.url)),
    },
    null,
    2,
  ) + "\n",
);
if (results.some((r) => !r.ok)) process.exitCode = 1;
