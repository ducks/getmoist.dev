# Verification — company website evolution

Local verification recorded on 2026-12-12. Publication status is tracked by the
repository’s Publish GitHub Pages workflow.

## Automated checks

- PASS: 5 deterministic Node tests: explicit registry/source evidence, six homepage
  features, category membership, research metadata, legacy route handling, all
  generated internal links/fragments/assets, sitemap entries, reproducible output
  and draft exclusion.
- PASS: HTML validation and repository formatting checks.
- PASS: 36 Chromium/Playwright tests. Main pages at 320, 390, 768 and 1440 CSS px;
  keyboard skip navigation, semantic headings, current navigation, horizontal
  overflow, local resources, dark default, persistent light preference, blocked
  storage, no-JavaScript navigation, evidence links and 404 behavior.
- PASS: axe WCAG 2 A/AA and 2.1 AA rules for the browser-tested pages in dark and
  light themes. This is automated screening, not accessibility certification.
- PASS: 72 unique external HTTP URLs returned success, including all three
  research platforms, BeanLedger and the founder site. Record:
  `artifacts/external-links.json`. Remote fragments and service functionality are
  not independently verified by the reachability checker.
- PASS: SDD Pixel Pusher brand specification validator, revision 3. Structural
  validation is not human approval or legal review.

`make release-prep` is the combined local build/lint/test/browser gate. `make links`
is separate because it needs the network.

- PASS: `nix --extra-experimental-features 'nix-command flakes' build path:. --no-link --offline`
  built the pinned derivation, including the deterministic checks. `path:.` includes
  new files in this uncommitted working tree; the Git-based flake source requires
  them to be tracked for a normal release.

## Visual review

Inspected real captures of the live original homepage, the new desktop dark
homepage and Research index, mobile light homepage and dark Labs, and the new
1200×630 social image. Captures are in ignored `artifacts/`; the social asset is
committed source. Strong display type and maritime blues survive the evolution;
ruled rows replace box grids and the warm accent is limited to structural details.

Review found redundant Research labels and screenshot focus state; those were
corrected. The skip link now targets a programmatically focusable main element,
and browser tests assert that focus actually moves. Capture after navigation
clears the test focus state for representative screenshots.

## Performance and reproducibility

Static HTML, one local WOFF2 font, fingerprinted CSS and one small theme script.
No hydration, client framework, third-party page requests or runtime GitHub calls.
The homepage uses responsive sources for the restored wave illustration; existing artwork
remains available for retained pages and provenance. No new dependencies were
added. Browser tests verify first-party-only requests for the no-JS navigation flow.

Repeat builds produce identical HTML and content-addressed asset names. Generated
project pages are committed and checked against the registry before production
builds. CI and GitHub Pages keep using the same Make release gate.

## Limits and unresolved questions

No screen-reader session, device lab, Lighthouse score, DNS change or external
repository modification is claimed. The user accepted the restored full-width
wave hero and authorized release. Review of the portfolio READMEs establishes documented scope, not
independent execution of every project. License metadata is not a legal audit.

Discourse-specific work needs founder confirmation before company attribution.
Deferred prototypes need fresh maturity review. Future infrastructure is an
interest, not an offered service. Prior Flounders artwork and uncommitted user
changes were preserved; only the main focus target was added to its template.
