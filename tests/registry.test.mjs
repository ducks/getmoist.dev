import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { projects, syncRegistry } from "../scripts/registry.mjs";
const inventory = JSON.parse(
  readFileSync(new URL("../data/repository-inventory.json", import.meta.url)),
);
test("registry is explicit, source-backed and generates current content", () => {
  syncRegistry(true);
  const slugs = new Set(projects.map((p) => p.slug));
  assert.equal(slugs.size, projects.length);
  assert.equal(inventory.repositories.length, 165);
  for (const p of projects) {
    assert.match(p.slug, /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/);
    assert.ok(
      ["Active", "Preview", "Experimental", "Research", "Archived"].includes(
        p.status,
      ),
    );
    const source = inventory.repositories.find(
      (r) => r.html_url === p.repositoryUrl,
    );
    assert.ok(
      source?.readmeReviewed && !source.fork && !source.archived,
      p.name,
    );
    assert.equal(source.decision, "Include");
    for (const url of [
      p.repositoryUrl,
      p.websiteUrl,
      p.documentationUrl,
      ...p.relatedRepositories.map((r) => r.url),
    ].filter(Boolean))
      assert.equal(new URL(url).protocol, "https:");
    for (const slug of p.relatedProjects) assert.ok(slugs.has(slug));
    if (p.category === "Research")
      assert.ok(
        p.question && p.methodology && p.limitations && p.documentationUrl,
      );
    if (p.category === "Labs") assert.equal(p.status, "Experimental");
  }
  assert.equal(projects.filter((p) => p.featured).length, 6);
  assert.ok(
    !projects.some((p) => /discourse-|yapper|^lok$|^llm-tui$/.test(p.slug)),
  );
});
