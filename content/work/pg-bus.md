+++
title = "PG Bus"
description = "Transactional messaging on PostgreSQL."
path = "software/pg-bus"
aliases = ["work/pg-bus/"]
weight = 16
[taxonomies]
tags = ["Developer tools", "Infrastructure"]
[extra]
featured = false
listed = true
category = "Systems and developer infrastructure"
kind = "Systems and developer infrastructure"
status = "Active"
repository = "https://github.com/ducks/pg-bus"
website = ""
documentation = ""
technologies = ["Rust"]
related_repositories = []
related_projects = []
verified_at = "2026-12-12"
question = ""
methodology = ""
limitations = ""
license = "MIT"
+++

Publish messages in the caller’s transaction, retain a backlog and resume subscribers from a cursor. Delivery uses server-sent events with a long-poll fallback.
