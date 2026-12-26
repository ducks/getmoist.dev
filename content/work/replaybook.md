+++
title = "Replaybook"
description = "Do infrastructure-agent repairs survive a restart?"
path = "software/replaybook"
aliases = ["work/replaybook/"]
weight = 2
[taxonomies]
tags = ["Research"]
[extra]
featured = true
listed = true
category = "Research"
kind = "Research"
status = "Research"
repository = "https://github.com/ducks/replaybook"
website = ""
documentation = "https://github.com/ducks/replaybook-infra/blob/main/BENCHMARK.md"
technologies = ["Python"]
related_repositories = [{ name = "replaybook-infra", url = "https://github.com/ducks/replaybook-infra" }, { name = "replaybook-scenarios", url = "https://github.com/ducks/replaybook-scenarios" }]
related_projects = []
verified_at = "2026-12-12"
question = "Can an agent restore a service without losing its state?"
methodology = "Run agents in isolated incidents; check user-facing behavior, preserved state, service restart and host reboot against scenario-specific contracts."
limitations = "Results apply to the tested scenarios and harness versions. Passing a bounded benchmark does not establish general operational competence."
license = "MIT"
+++

An incident trainer and evaluation runner, with separate scenario packs for container incidents and stateful infrastructure.
