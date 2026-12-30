# Moist — Fully Immersed.

Independent software, experimental AI, and secondhand supercomputing. Based in Portland, Oregon.

Zola serves semantic HTML with local typography, dark and light themes
(dark by default), editorial project rows and a persistent theme toggle.
Production Pages adds [optional GPD analytics](docs/analytics.md). Local builds remain untracked. Fonts are local and no live GitHub API requests are required.

## Architecture and content

- `/`: company identity, three divisions and three selected projects.
- `/software/`: agent engineering, systems/developer infrastructure and independent software.
- `/research/`: questions, methodology, source evidence and limitations.
- `/labs/`: clearly labeled experiments.
- `/about/`: philosophy, founder and sustainable-computing interests.
- /software/projects/ lists every published project. Detail pages use /software/<slug>/.
- /work/ and the old project URLs redirect to the new addresses. Historical references,
  /tags/ and /flounders/ keep their original URLs.

`data/projects.json` is the editorial source of truth. `scripts/registry.mjs`
generates committed Zola Markdown in `content/work/`; templates use that catalog
for local homepage selections, categories, tags and detail pages. Production builds fail
on stale generated files. Nothing downloads GitHub metadata during a build.
`data/repository-inventory.json` records the complete 165-repository public
snapshot, decisions and reviewed README hashes from 2026-12-12. It is review
evidence, not an automatic publishing feed, and is not shipped in `dist/`.

See `docs/evolution-plan.md` for the assessment and pre-implementation plan,
`docs/inventory.md` for every inclusion decision, `docs/sources.md` for source
and maturity policies, `brand.toml` for visual direction, and
`docs/validation.md` for verification results. Prior artwork provenance remains
in `docs/artwork.md`; the homepage uses the five WebP exports supplied in Moist-Homepage-Assets.zip.

## Development

Zola 0.23, Node 24 and Make, or `nix develop` using the committed flake lock:

```sh
make setup
make dev
```

Open http://localhost:5190. Zola rebuilds and reloads after edits.
Use `zola serve --port 5200` for a different port. The server binds loopback only.
`package-lock.json` pins development dependencies; use `npm ci`, not ad-hoc updates.
On a fresh Linux machine, Playwright may need its OS libraries installed with
`npx playwright install --with-deps chromium` (CI does this). On NixOS, use a
compatible Chromium/Playwright environment; the flake's offline build requires no
browser or npm packages.

| Target              | Purpose                                                               |
| ------------------- | --------------------------------------------------------------------- |
| `make setup`        | Install locked tooling and Chromium                                   |
| `make dev`          | Serve source locally                                                  |
| `make build`        | Build static `dist/` with content-hashed CSS and theme script         |
| `make preview`      | Build and serve production output                                     |
| `make test`         | Deterministic content/build tests                                     |
| `make test-browser` | Responsive, keyboard, no-JS and axe accessibility checks; screenshots |
| `make lint`         | HTML validation and formatting checks                                 |
| `make format`       | Apply formatting                                                      |
| `make check`        | Lint, tests and production build                                      |
| `make release-prep` | All checks including browsers; no publication                         |

`nix flake check` builds the static site and runs offline Node tests. `nix build`
produces static output in `result/`. These checks complement, rather than replace,
the npm HTML/accessibility/browser checks. Nixpkgs is pinned in `flake.lock`.

Page copy lives in `content/`, project source in `data/projects.json`, shared HTML in `templates/`, and assets in `static/`.
Zola generates project detail pages, tag indexes and the sitemap into `dist/`. Browser screenshots are
written to ignored `artifacts/`, never shipped. Regenerate the committed 1200×630 social preview with
`node scripts/social.mjs` after installing Chromium. The latter is build-time
only. Keep `static/assets/social.png` in Git so normal builds need no browser.

## GitHub Pages release

1. Push reviewed commits to [ducks/getmoist.dev](https://github.com/ducks/getmoist.dev).
2. Under Settings → Pages, choose **GitHub Actions** as the build source.
3. Configure and verify the custom domain `getmoist.dev` in GitHub Pages; configure
   DNS for the chosen account following [GitHub’s custom-domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). The included
   `CNAME` records the intended hostname but is ignored by the Actions publishing
   flow; the repository Pages setting controls the domain.
4. Enable HTTPS once the certificate is available.
5. Run `make release-prep`, merge the reviewed feature branch to `main`, and push
   `main`. **Publish GitHub Pages** runs automatically after each push.

The publication workflow is limited to `main` and runs the full release checks
before deploying. Pull requests run checks without publishing. A manual Actions
trigger remains available for retries. To roll back, revert the relevant source change on a feature branch,
review/merge, then push `main` to publish the revert. No secrets are required for static content.
Assets use root-relative paths for this custom-domain site; a `/repository/`
project URL is not a supported production base. `404.html`, `robots.txt`, sitemap,
favicon, canonical and social metadata are included.

## Other static hosts

Copy `dist/` to the host's document root. Example Caddy configuration:

```caddyfile
getmoist.dev {
    root * /srv/getmoist.dev
    encode zstd gzip
    @versioned path_regexp versioned ^/(styles|theme)\.[a-f0-9]+\.(css|js)$
    header @versioned Cache-Control "public, max-age=31536000, immutable"
    file_server
    handle_errors {
        rewrite * /404.html
        file_server
    }
}
```

Only fingerprinted CSS and JavaScript are safe for immutable caching. Keep HTML and fixed-name
artwork revalidatable. GitHub Pages controls its own cache/compression headers;
this repository does not pretend to override them via an unsupported headers file.
The layout uses system fonts, the favicon is vector-native, and there are no
third-party page requests. No service worker. Local storage holds only the explicit light/dark display preference.
Without JavaScript, all content and navigation work in the default dark theme.

## Validation and release limits

Browser tests cover 320/390/768/1440px widths, horizontal overflow, skip-link
keyboard behavior, page navigation, reduced motion, automated WCAG AA checks,
404 handling, no-JavaScript use and first-party-only requests. See
[docs/validation.md](docs/validation.md) for measured local results and limits.
Automated accessibility tests do not replace human assistive-technology testing.
Lighthouse 95+ scores are targets; only measured results should be reported.

## Editing the registry

Edit `data/projects.json`, then run:

```sh
make registry
make check
make test-browser
make links           # network-dependent external HTTP check
```

`make dev` synchronizes the registry once before starting Zola. After editing the
registry during a dev session, run `make registry` again; Zola watches generated
Markdown. Do not hand-edit generated project pages. The three historical pages
(DateVer and two Discourse references) are hand-written, unlisted exceptions.
When removing an initiative, preserve its old route deliberately rather than
leaving a stale generated page. Keep useful tag URLs where practical.

Each entry owns name, slug, short/extended copy, category, status, featured flag,
repository/website/documentation URLs, related repositories/projects, technologies,
verified license (or null), review date, and optional research question, method
and limitations. Array order controls listing order. The homepage uses the ordered IDs in content/_index.md independently of the
registry featured flag. Local IDs resolve to generated project pages. External
selections supply a title, description and destination in the same front matter.
Edit config.toml to update the shared division links and illustrations.
Technologies currently records the GitHub-reported primary language, not a full
stack audit. Recheck README scope and license notices before changing claims.

Refresh the inventory through the public API, review the diff and update decisions
explicitly; do not copy every repository into the registry:

```sh
gh api --paginate 'users/ducks/repos?per_page=100&type=owner&sort=full_name' --slurp > /tmp/moist-repos-pages.json
gh api repos/ducks/PROJECT/readme -H 'Accept: application/vnd.github.raw+json'
```

The link check reads the generated HTML, follows external HTTP redirects and
writes `artifacts/external-links.json`. It fails on unreachable or non-success
responses; availability, authentication and rate limiting can affect results.
It does not verify remote URL fragments or service functionality. Internal URLs,
fragments, assets and sitemap inclusion are covered by deterministic tests.

## Reusable attribution

`docs/attribution.html` is a dependency-free snippet for independent project
websites. `templates/partials/attribution.html` supplies the Zola equivalent:

```html
<a href="https://getmoist.dev/" rel="author">Built by Moist.</a>
```

Inherit the host site's typography, retain keyboard focus styling and provide
sufficient contrast. No external project repositories were modified.

## Scope and open questions

Discourse-specific projects (including Yapper) are withheld until company
ownership is confirmed. Historical URLs explicitly avoid company attribution.
Lok and llm-tui are superseded; old ARF companions use a retired interface.
Some initial prototypes are deferred; every decision is in the inventory.
Future infrastructure concepts remain exploratory, with no service offering.
Human visual approval, assistive-technology review and deployment remain separate
from the local automated checks. Do not treat README review as a test of the
portfolio projects themselves.
