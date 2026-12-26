import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
export const projects = JSON.parse(
  readFileSync(new URL("../data/projects.json", import.meta.url)),
);
export function renderProject(p, index) {
  const tags =
    p.category === "Research"
      ? ["Research"]
      : p.category === "Labs"
        ? ["Experiments"]
        : p.category === "Agent engineering"
          ? ["AI", "Developer tools"]
          : p.category === "Systems and developer infrastructure"
            ? ["Developer tools", "Infrastructure"]
            : ["Applications"];
  if (["arf", "jobl", "humanifest"].includes(p.slug))
    tags.push("Specifications");
  const extra = {
    featured: p.featured,
    listed: true,
    category: p.category,
    kind: p.category,
    status: p.status,
    repository: p.repositoryUrl,
    website: p.websiteUrl,
    documentation: p.documentationUrl,
    technologies: p.technologies,
    related_repositories: p.relatedRepositories,
    related_projects: p.relatedProjects,
    verified_at: p.verifiedAt,
    question: p.question,
    methodology: p.methodology,
    limitations: p.limitations,
    license: p.license || "",
  };
  const toml = (value) =>
    Array.isArray(value)
      ? "[" + value.map(toml).join(", ") + "]"
      : value && typeof value === "object"
        ? "{ " +
          Object.entries(value)
            .map(([k, v]) => `${k} = ${toml(v)}`)
            .join(", ") +
          " }"
        : JSON.stringify(value);
  return `+++\ntitle = ${toml(p.name)}\ndescription = ${toml(p.description)}\npath = "software/${p.slug}"\naliases = ["work/${p.slug}/"]\nweight = ${index + 1}\n[taxonomies]\ntags = ${toml(tags)}\n[extra]\n${Object.entries(
    extra,
  )
    .map(([k, v]) => `${k} = ${toml(v)}`)
    .join("\n")}\n+++\n\n${p.extendedDescription}\n`;
}
export function syncRegistry(check = false) {
  for (const [i, p] of projects.entries()) {
    const path = new URL(`../content/work/${p.slug}.md`, import.meta.url);
    const expected = renderProject(p, i);
    if (check) {
      if (readFileSync(path, "utf8") !== expected)
        throw new Error(
          `Stale generated project: ${p.slug}. Run make registry.`,
        );
    } else writeFileSync(path, expected);
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  syncRegistry(process.argv.includes("--check"));
