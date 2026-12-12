# Moist website evolution

## Assessment — 2026-12-12, before implementation

The live site and local implementation use Zola, Tera templates, semantic static
HTML, a local OFL Noto Sans Black font, system monospace, blue light/dark themes,
and a small theme/headline script. The illustrated wave hero and droplet wordmark
establish a recognizable identity. Work is a flat, repetitive card grid; research
and experiments are mixed with software, and some descriptions are now outdated.
The random headline weakens the requested fixed company identity.

Keep Zola, the wordmark, font, palette, native document navigation, project URLs,
tag browsing, fingerprinted assets, robots/sitemap, Nix flake, Make workflow,
Node tests, Playwright/axe and GitHub Pages deployment. No framework or runtime
API is needed. GitHub Actions runs release preparation before publishing main;
this task prepares local changes only. Existing uncommitted Flounders artwork,
template and CSS changes belong to the user and must be preserved.

## Implementation plan

1. Capture the complete public GitHub inventory and review candidate READMEs.
   Store metadata, review evidence, explicit decisions and repository relationships.
2. Introduce an editorial JSON registry, checked generation of Zola project pages,
   and a shared project renderer. Keep legacy paths without implying ownership.
3. Add /software/, /research/, /labs/ and revise / and /about/. Retain /work/ as
   the full curated index and /flounders/ as an existing secondary page.
4. Preserve heavy typography and maritime blues, reduce literal wave imagery on
   the company homepage, and use ruled editorial rows, numbered sections and a
   restrained oxidation accent. Default to dark, with a persistent light option.
5. Give research entries questions, methods, evidence links and limits. Represent
   related repos within initiatives; show conceptual roles without integration claims.
6. Update social artwork, reusable attribution, documentation and verification.
   Check registry, internal links/fragments, external URLs, HTML, repeatability,
   keyboard/no-JS use, both themes, responsive overflow and axe; inspect screenshots.

## Editorial decisions

Statuses describe the reviewed repository, not support contracts. Active means
ongoing usable engineering with documented usage; Preview means an initial or
incomplete implementation; Research means an empirical investigation;
Experimental means an exploratory system. Recent pushes alone do not prove support.

The brief supplies company attribution for selected independent initiatives.
Discourse-specific work, including Yapper, is withheld pending explicit ownership
confirmation. Commons and Squeal are independent general-purpose experiments,
not Discourse plugins or replacements; keep their limitations prominent.
ARF's current specification/roadmap model supersedes the old reasoning tracker;
arf-demo and arf-skill are historical companions, not compatible integrations.
Lok and llm-tui are superseded and belong in related-history notes, not active lists.
Portable resumes groups JOBL, SRG and hosted-resumes.com; no hosting launch claim.

No infrastructure products or services are offered. About may describe sustainable
computing as an interest, without announcing Scrapyard, reclAIm or LittleRack.

## SDD applied

Local checkout of https://github.com/ducks/sdd, verified against the public skill
inventory: skills/pixel-pusher/SKILL.md and skills/codebase-foundation/SKILL.md.
Applied existing-brief execution, preserved design equity, explicit source/maturity
limits, native Make/Nix checks, and capture–inspect–revise visual review. Their
monitoring, worker and CRUD baselines do not fit this static site.

## Acceptance

Six requested homepage features. Five primary destinations. Explicit registry
selection; no live GitHub request. All included repositories reviewed. Research
claims bounded by sources. Existing user changes retained. Build and verification
results recorded honestly; nothing deployed or changed in external repositories.

## Follow-up: restore the wave

The user clarified that the original full-width wave composition and wavy bottom
border should return, rather than an image panel on the right. Restored the
original hero markup and responsive styles with the current company copy.
The primary tagline remains fixed. Brand specification revision 3.
