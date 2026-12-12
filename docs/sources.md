# Editorial sources and review policy

Reviewed 2026-12-12. The complete paginated public GitHub API inventory contains
165 repositories. All 48 included initiatives and their companion repositories
have reviewed public READMEs. Five additional candidates and Yapper were reviewed
and deferred/withheld. The inventory records each README's SHA-256 and the API's
repository URL, default branch, last push, fork/archive flags and license metadata.
Use `data/repository-inventory.json` for machine-readable evidence and
`docs/inventory.md` for the complete decision table.

The live getmoist.dev homepage was inspected in a browser before implementation.
It used a random headline, wave artwork and a flat project catalog. Existing
source descriptions were rechecked rather than accepted as current facts.

## Material corrections

- https://github.com/ducks/arf: current source stores versioned specifications and
  roadmaps. Reasoning-tracker commands are retired. arf-demo and arf-skill are
  historical companions, not compatible integrations with the redesign.
- https://github.com/ducks/lok: explicitly superseded by llm-mux; no ongoing fixes.
- https://github.com/ducks/llm-tui: superseded by Claux.
- https://github.com/ducks/nixify: read-only inventory and conservative migration
  drafts; not a bootable NixOS system or installation tool.
- https://github.com/ducks/webstead: early development; deferred.
- https://github.com/ducks/git-agent: central compilation/reconciliation commands
  remain unimplemented; deferred.
- https://github.com/ducks/token-manager: Linux CLI spike with account-specific
  adapter coverage; deferred from the software portfolio.
- https://github.com/ducks/yapper: a Discourse plugin; company attribution withheld.

## Research

Each research registry entry carries a question, methodology, limitations and a
source/evidence link. Research platforms supplied in the brief are linked with
no performance claims:

- https://return-on-inference.dev/ — public activity comparisons, not a productivity
  score or causal inference about AI. Source: https://github.com/ducks/roi.
- https://isitrustyet.com/ — curated migration observations, not a census or proof
  that AI causes successful ports. Source: https://github.com/ducks/isitrustyet.com.
- https://highinference.dev/ — provenance/lineage metadata, not benchmark rankings.
  Source: https://github.com/ducks/highinference.
- https://github.com/ducks/model-fingerprint — behavioral observations cannot
  establish hidden model identity or vendor attribution.
- https://github.com/ducks/murmur — synthetic exploratory experiments; no proven
  general-purpose architecture. Negative results and limits are part of the source.
- https://github.com/ducks/agents-of-empires — scenario-bound external-referee
  evaluation; inspect match records and methodology rather than generalizing ranks.
- https://github.com/ducks/replaybook and its infrastructure pack — durable repair
  evaluation; behavior, state preservation and restart/reboot checks matter.

## Attribution and maturity

The user's company brief supplies the intended attribution of selected independent
work. README review establishes documented purpose and limitations, not commercial
availability or a successful independent execution of the projects. No recency
threshold automatically makes a repository maintained. Active means ongoing usable
engineering documented by its source; Preview signals incomplete scope; Research
and Experimental are explicit editorial classifications.

API license detections are displayed only when an SPDX identifier is available.
Null/NOASSERTION is omitted; upstream license files and vendored notices prevail.
No licenses, source files or notices in external repositories were changed.
Commons and Squeal are independent general-purpose experiments despite their
Discourse references; employer-specific projects are withheld. Final ownership
questions remain for the founder, as documented in the inventory.
