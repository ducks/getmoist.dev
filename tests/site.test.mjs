import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import {
  readFileSync,
  existsSync,
  mkdtempSync,
  rmSync,
  readdirSync,
  cpSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { projects } from "../scripts/registry.mjs";
import { build } from "../scripts/build.mjs";
const out = mkdtempSync(join(tmpdir(), "moist-zola-"));
before(() => build(out));
after(() => rmSync(out, { recursive: true, force: true }));
const html = (route = "") =>
  readFileSync(join(out, route, "index.html"), "utf8");
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) =>
    item.isDirectory() ? files(join(dir, item.name)) : [join(dir, item.name)],
  );
}
test("every generated HTML document has a heading, title, working internal links and fingerprinted assets", () => {
  const titles = new Set();
  for (const file of files(out).filter((f) => f.endsWith(".html"))) {
    const text = readFileSync(file, "utf8");
    if (text.includes("<title>Redirect</title>")) {
      const target = text.match(/<a href="([^"]+)"/)[1];
      assert.ok(
        target.startsWith("/software/") &&
          existsSync(join(out, target, "index.html")),
        file,
      );
      assert.ok(text.includes(`url=${target}"`), file);
      continue;
    }
    assert.equal((text.match(/<h1\b/g) || []).length, 1, file);
    const title = text.match(/<title>(.*?)<\/title>/s)[1];
    assert.ok(!titles.has(title), title);
    titles.add(title);
    assert.match(text, /styles\.[a-f0-9]{12}\.css/);
    assert.match(text, /theme\.[a-f0-9]{12}\.js/);
    for (const [, href] of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = new URL(
        href,
        "https://getmoist.dev" + file.slice(out.length),
      );
      if (url.hostname !== "getmoist.dev") continue;
      const target = join(
        out,
        url.pathname.endsWith("/") ? url.pathname + "index.html" : url.pathname,
      );
      assert.ok(existsSync(target), `${file}: ${href}`);
      if (url.hash && target.endsWith(".html"))
        assert.ok(
          readFileSync(target, "utf8").includes(`id="${url.hash.slice(1)}"`),
          href,
        );
    }
  }
  assert.ok(existsSync(join(out, "research/index.html")));
  assert.ok(!existsSync(join(out, "content")));
  assert.equal(readFileSync(join(out, "CNAME"), "utf8").trim(), "getmoist.dev");
});
test("curated pages, research evidence and legacy URLs", () => {
  for (const slug of ["software", "research", "labs", "about"]) {
    assert.ok(html(slug).includes(`aria-current="page"`));
    assert.ok(
      readFileSync(join(out, "sitemap.xml"), "utf8").includes(`/${slug}/`),
    );
  }
  assert.deepEqual(
    [...html().matchAll(/class="work-row" href="([^"]+)"/g)].map((m) => m[1]),
    [
      "/software/claux/",
      "https://research.getmoist.dev/research/zoned/",
      "https://github.com/ducks/hatchery",
    ],
  );
  const index = html("software/projects");
  assert.ok(html("work").includes('href="/software/projects/"'));
  for (const { slug } of projects) {
    const url = `/software/${slug}/`;
    assert.ok(index.includes(`href="${url}"`), slug);
    assert.ok(html(`work/${slug}`).includes(`href="${url}"`), slug);
    const detail = html(`software/${slug}`);
    assert.ok(
      detail.includes('href="/software/" aria-current="location"'),
      slug,
    );
    assert.ok(
      detail.includes(`rel="canonical" href="https://getmoist.dev${url}"`),
      slug,
    );
  }
  for (const slug of ["discourse-rs", "discourse-taper", "date-ver"]) {
    assert.ok(!index.includes(`/work/${slug}/`));
    assert.ok(html(`work/${slug}`).includes("Historical reference"));
  }
  assert.ok(html("software/replaybook").includes("The method"));
  assert.ok(html("software/arf").includes("retires reasoning-record commands"));
  assert.ok(html("software/jobl").includes("hosted-resumes.com"));
  assert.ok(html("tags/specifications").includes("/software/arf/"));
  assert.ok(!html("tags/specifications").includes("/work/date-ver/"));
  assert.ok(!html("software").includes("/software/squeal/"));
  assert.ok(html("labs").includes("/software/squeal/"));
});
test("build output is repeatable", () => {
  const first = html();
  build(out);
  assert.equal(html(), first);
});
test("draft entries do not leak into the catalog, tag pages or sitemap", () => {
  const scratch = mkdtempSync(join(tmpdir(), "moist-draft-"));
  try {
    for (const name of ["config.toml", "content", "templates", "static"])
      cpSync(name, join(scratch, name), { recursive: true });
    writeFileSync(
      join(scratch, "content/work/hidden.md"),
      '+++\ntitle="HIDDEN_DRAFT"\ndraft=true\n[taxonomies]\ntags=["SECRET_TAG"]\n+++\nNot published.\n',
    );
    execFileSync("zola", ["build"], { cwd: scratch, stdio: "pipe" });
    for (const file of files(join(scratch, "public")).filter((f) =>
      /\.(html|xml)$/.test(f),
    )) {
      const text = readFileSync(file, "utf8");
      assert.ok(!text.includes("HIDDEN_DRAFT"));
      assert.ok(!text.includes("SECRET_TAG"));
    }
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});
