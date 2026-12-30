.PHONY: help setup dev build preview test test-browser lint format check release-prep
help: ## List commands
	@awk 'BEGIN {FS = ":.*## "} /^[a-z-]+:.*## / {printf "%-16s %s\n", $$1, $$2}' $(MAKEFILE_LIST)
setup: ## Install locked development dependencies and Chromium (Zola via nix develop)
	npm ci
	npx playwright install chromium
dev: ## Zola live-reload server at localhost:5190
	npm run dev
build: ## Build Zola into dist/ with fingerprinted CSS and JS
	npm run build
preview: build ## Serve production dist/ at localhost:5190
	npm run preview
test: ## Run deterministic build and content tests
	npm test
test-browser: build ## Test desktop/mobile accessibility, navigation and capture screenshots
	npm run test:browser
lint: ## Build, validate generated HTML and check source formatting
	npm run lint
format: ## Format source and tooling
	npm run format
check: lint test build ## Run local source and production checks
release-prep: check test-browser ## Prepare and verify dist/ without publishing
	@echo "Static release ready in dist/. Nothing has been published."

.PHONY: registry links
registry: ## Regenerate project pages from the editorial registry
	node scripts/registry.mjs
links: build ## Validate public external links (network required)
	node scripts/check-links.mjs

.PHONY: analytics-audit analytics-check analytics-test
analytics-audit: ## Check all live homepages and client hashes without sending hits
	node scripts/analytics/audit.mjs
analytics-test: ## Test pinned GPD and GoatCounter clients with intercepted requests
	sh scripts/analytics/fixtures.sh
	node scripts/analytics/browser.mjs
	node --test scripts/analytics/report.test.mjs
analytics-check: analytics-test analytics-audit ## Run regression tests and production audit
	node scripts/analytics/deployed.mjs
