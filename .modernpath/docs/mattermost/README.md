# Mattermost

An enterprise collaboration platform for secure messaging, team coordination, and workflow automation, with real-time delivery, a rich HTTP API, plugins, and enterprise options (search, compliance, clustering).

## Overview

This tree mixes **generated** module-level analysis (under `docs/module/`, `docs/subsystem/`, `docs/architecture/`) with **curated** navigation docs: [capabilities](capabilities/INDEX.md), [patterns](patterns/INDEX.md), and [subsystems](subsystems/INDEX.md). Prefer the curated indexes for orientation; use Tier 3 module files for drill-down when the filename maps clearly to a package.

Quick links: [Glossary](GLOSSARY.md) · [Quick reference (repo map)](QUICK_REFERENCE.md) · [Capability → paths](capabilities/CROSS_REFERENCE.md) · [How to maintain these docs](DOCUMENTATION_MAINTENANCE.md)

## Tech stack

See [tech-stack.md](tech-stack.md) for languages, databases, and major frameworks.

## Product definition

### Mission

Provide a large-scale enterprise collaboration platform for secure messaging, team coordination, and workflow automation.

### Key features

Real-time messaging (teams, channels, posts), REST API v4, webhooks and integrations, data governance (retention, exports), advanced search (Elasticsearch/OpenSearch), content moderation, remote clusters and shared channels, background jobs, plugins, identity integrations (LDAP/SAML/SSO), and optional AI-assisted features where configured.

### Audience

System administrators, end users, integrators, security reviewers, contributors, and enterprise developers.

### Value proposition

A secure, compliant, and extensible communication environment with fine-grained access control and data governance for regulated environments.
