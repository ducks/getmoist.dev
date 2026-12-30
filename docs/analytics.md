# Moist analytics

## Inventory and decisions, 2026-12-29 Pacific

Name.com zone inventory, GitHub Pages configuration, repository review and HTTPS GETs without executing scripts found the following sites. All returned 200. Before rollout all had **no active endpoint** and no observed tracking. Repository names are under ducks on GitHub. Workflow means GitHub Pages Actions. The GPD build step runs after rendering, except where the published branch contains the HTML itself.

| Hostname                | Repository     | Renderer    | Deployment and migration                                     |
| ----------------------- | -------------- | ----------- | ------------------------------------------------------------ |
| getmoist.dev            | getmoist.dev   | Zola + Node | workflow dist                                                |
| research.getmoist.dev   | moist-research | Zola + Nix  | manual workflow public after mounts, replace disabled option |
| dryrun.getmoist.dev     | dry-run        | Zola        | workflow public                                              |
| freenet.getmoist.dev    | freenet        | Python      | workflow dist                                                |
| scrapyard.getmoist.dev  | scrapyard-site | static HTML | instrument main root                                         |
| berth.getmoist.dev      | berth          | Node        | workflow site/dist                                           |
| bpm.getmoist.dev        | bpm            | Node + Bash | instrument gh-pages and renderer output                      |
| majakka.getmoist.dev    | majakka        | Python      | workflow dist/site-public                                    |
| tributary.getmoist.dev  | tributary      | static HTML | workflow dist/site                                           |
| everyware.getmoist.dev  | everyware      | Python      | workflow result-site/public                                  |
| yhteys.getmoist.dev     | yhteys         | Python      | workflow dist/site                                           |
| collective.getmoist.dev | unknown        | unknown     | no DNS, excluded                                             |

No independent Moist history was identified. Preserve all prior site rows. Pond already serves stats.generalpurpose.design, stats.hotbrown.coffee, stats.jakegoldsborough.com, stats.date-ver.com, stats.gnarlyvoid.com, stats.jobl.dev, stats.srg.jobl.dev, stats.replaybook.dev, stats.agentzen.garden, stats.horseai.dev, stats.hausplants.art, stats.birdhaus.art and stats.highinference.dev. Each uses HTTPS /count and /count.js with the dashboard at /. Leave these and Mainline unchanged.

0. Pond's v2.6.0 isolated SQLite test stored getmoist.dev/ as /getmoist.dev and berth.getmoist.dev/docs/ as /berth.getmoist.dev/docs. An unknown query survived. Strip queries before transmission. Preserve native path normalization. BPM changes filters via query strings. No confirmed HTMX page router.
1. Use a separate unlinked private site in goatcounter-gpd on loopback 8091. Existing Restic preparation snapshots the whole database with SQLite backup and integrity check. Use a separate login, restrict browser collection at Caddy and disable session collection.
2. Keep GoatCounter's native visibility, opt-out and bot filtering where applicable. The loader waits for a visible page, then calls count with a sanitized path. Disable automatic onload and click events. Keep referrers at origin granularity. Allow only simple campaign slugs for utm_source, ref, src, source, utm_campaign and campaign. Drop other query data, screen dimensions and fragments. Never put identifiers in campaign labels.
3. Use one pinned build component in [GPD](https://github.com/ducks/generalpurpose.design/tree/4c8620a5da77fcbe4e630ec762e6284721598c8b/analytics). The local deferred loader checks the exact HTTPS origin before asynchronously requesting the self-hosted client. No remote custom script, inline bootstrap or runtime dependence on the design site. Ignore unchanged paths, hash updates and filter swaps. Count HTMX pushed, replaced and restored paths when they change. A future custom router needs a tested navigation hook.
4. All 11 active sites switched from off to https://stats.getmoist.dev/count on December 29 Pacific (December 30 UTC). Nine Pages workflows instrument the final artifact. Research includes both imported sites and no longer has a dormant template tracker. BPM and Scrapyard publish generated HTML directly. Preserve history on rollback by reverting the integration only.
5. Check the pinned client and loader digests. Exercise the real scripts in Chromium with every count intercepted. A server upgrade requires rechecking client behavior before accepting a new digest.
6. GoatCounter 2.6.0 reports totals, paths and sources. It has no project dimension for these prefixed paths. Aggregate the paginated statistics API in memory. The CLI stores no traffic data.
7. The canonical GPD scaffolding instructions include the production build step. Register hosts explicitly to keep previews and other brands out.

## Privacy and scope

[Moist dashboard](https://stats.getmoist.dev/) requires authentication. The public client is /count.js. Pond proxies the Moist hostname via Caddy with automatic TLS and access logging skipped. Caddy checks the Origin or Referer on /count against registered browser hosts. This filters accidental traffic. Headers can be forged. Keep admin access private and use read-only statistics credentials for reports.

The site collects aggregate page counts, referral sources and country (collection flags 2 + 16). No visitor cookies, session recognition, device profiles or raw hit exports. Country is derived from the network request. Dashboard login cookies are separate. Treat counts as views, including reloads. Keep page titles and paths public and free of user data. Exclude private documents, dynamic identifier routes and sensitive content before applying this component. The installer skips 404.html and refresh redirects. No changes to unrelated brands or their login accounts.

## Add a site

1. Add the hostname, repository and upload directory in data/analytics.json. Check the Pages custom domain and HTTPS first. Add the exact host to both Moist expressions in pond-nix/services/caddy.nix and deploy using Pond's normal review and make deploy procedure. No new stats vhost, site, database or DNS entry is needed for the collector.
2. Include the following immediately before upload-pages-artifact, after all renderers, checks and imports. Use a writable directory. Change dist to match the upload path. Omit hostname when a CNAME file is present.

```yaml
- uses: ducks/generalpurpose.design/analytics@4c8620a5da77fcbe4e630ec762e6284721598c8b
  with:
    directory: dist
    hostname: new.getmoist.dev
```

3. Keep the step in production publishing only. For direct branch publishing, run the pinned GPD install.py with Python 3.11 or newer on the assembled directory. For example, from the Scrapyard publication root with the reviewed GPD tree checked out alongside it, run `python3 ../generalpurpose.design/analytics/install.py . --production` after every regeneration. Commit the local gpd-analytics.js and updated HTML together. BPM launch releases read the pinned revision from GPD_REPO or the sibling GPD Git repository. Fetch that revision before offline release assembly. For manual exports use `bash site/analytics.sh dist/site`.
4. On sites with CSP, allow self for the loader and https://stats.getmoist.dev in script-src, connect-src and img-src for the client, beacon and fallback image respectively. Keep other policies intact. Pages currently needs no changes. Research's optional standalone Caddy deployment uses ANALYTICS_ORIGIN for the instrumented archive.
5. Run make analytics-check after deployment. Read the network panel with /count blocked if inspecting manually. Never generate production test hits. Verify a real visit later in the private dashboard.

The defaults need no analytics.toml. To disable, set enabled to false under [analytics] at the repository root and rebuild from clean files. To override for a different brand, use its exact host and independent site, for example:

```toml
[analytics]
enabled = true
provider = "goatcounter"
endpoint = "https://stats.example.org/count"
include_hostname = false
production_only = true
```

Keep include_hostname true for Moist. production_only controls installation without --production. Even when false, the runtime origin guard remains. Never install a second tracker on an already instrumented brand.

## Checks and reporting

Use nix develop and make setup for the site toolchain. make analytics-test caches checksum-verified GPD sources and GoatCounter 2.6.0 under artifacts/analytics on first use. CI runs the configuration, Chromium and reporting tests. make analytics-audit fetches the registered homepages and script files without executing scripts. make analytics-check adds intercepted Chromium checks against deployed documents, including deep links. No production count endpoint is contacted by these tests.

Use a GoatCounter API key with only statistics access. Keep it out of the repository and shell history. A Pond operator can use the existing reporting key for one command.

```sh
GOATCOUNTER_TOKEN="$(ssh -F ~/.ssh/config pond 'cat ~/.moist-goatcounter-stats')" node scripts/analytics/report.mjs summary --period 7d
```

With GOATCOUNTER_TOKEN supplied by a secret manager, run any of the following.

```sh
node scripts/analytics/report.mjs projects --period 30d
node scripts/analytics/report.mjs project freenet --period 30d
node scripts/analytics/report.mjs referrals --period 7d
node scripts/analytics/report.mjs referrals berth --period 7d
node scripts/analytics/report.mjs projects --period 7d --until 2027-01-08
```

Periods use complete UTC days. The optional until date is exclusive. Keep the reporting account in UTC. Projects compares the requested window to the preceding equal period. Set until to one period after an announcement to compare the windows around it. Summary lists the ten busiest pages. Project lists all matching pages. Referrals sums each source per project using /api/v0/stats/hits/{path_id}. It takes one or more requests per page. Filter by project for faster results. Use the dashboard for today's partial traffic, countries and date charts. The CLI uses /api/v0/stats/hits with exclude_paths pagination, ignores events and unknown hostnames, and accepts GoatCounter's normalized leading slash.

## Maintenance and recovery

- For missing data, check the Pages workflow, custom domain, exact origin, CSP, blockers and GoatCounter opt-out. Check TLS, the Caddy allowlist, the local loader hash, goatcounter-gpd and its loopback listener on 8091. Expect bot filtering, processing delay and no client on skipped documents. The dashboard should redirect anonymous requests to login and the statistics API should return 401 without a token.
- Pond runs goatcounter-gpd-snapshot at 02:50 UTC. Run `sudo systemctl start goatcounter-gpd-snapshot` for a fresh copy. SQLite backup includes committed WAL changes, checks integrity and atomically replaces /var/lib/goatcounter-gpd/snapshot.sqlite. Copy this file to protected storage before changes. It contains both brands and credentials.
- The existing 03:30 Restic schedule includes that snapshot and excludes live DB files. **Offsite backups are not working as of rollout.** Pond lacks the repository, password and environment files. Follow the pond-nix README with an existing approved destination. Verify the job and perform an isolated restore before relying on it. A local snapshot alone cannot survive loss of the VPS.
- Restore a selected snapshot into a new private staging directory. For configured Restic use `restic restore SNAPSHOT --target STAGING --include /var/lib/goatcounter-gpd/snapshot.sqlite` with the same repository and credentials as the unit. For local recovery copy the snapshot to staging. Run `sqlite3 -readonly STAGED_FILE 'PRAGMA integrity_check; SELECT cname FROM sites;'`. Verify both domains and reporting dates with an isolated copy. Never replace the shared live database for a Moist-only rollback. A full disaster restore requires coordinated approval for both sites. Stop goatcounter-gpd, retain the current database and WAL/SHM files separately, install the verified copy as goatcounter.db with goatcounter ownership and mode 0600 in a clean directory, restart and verify both dashboards. Review and rotate restored credentials.

## Rollout verification

The first rollout used pond-nix 860c1b8 and GPD 4c8620a. The local site checks passed for GPD, the apex, Research and Dry Run. Berth and Tributary passed their site tests in Chromium and Firefox. Everyware and Majakka passed their static checks. Yhteys and Freenet passed browser checks. BPM passed its site test and the instrumented fixture check. Scrapyard has no standalone test suite. Across 339 HTML files all eligible pages had exactly one loader. The live audit verified all 11 endpoints. Chromium intercepted exactly one pageview on each deployed homepage and five deeper routes. A disposable database on Pond with collection flags 18 recorded 11 distinct hostnames for /docs/ and zero individual hit rows. No production test pageviews were sent.
