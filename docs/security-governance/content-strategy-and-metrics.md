---
id: content-strategy-and-metrics
title: Documentation Content Strategy & Success Metrics
sidebar_label: Content Strategy & Metrics
sidebar_position: 7
description: Strategic framework for documentation taxonomy, SEO discoverability, AI/RAG authoring workflows, governance gates, and usability metrics across ShinCore Technologies.
doc_type: governance-policy
system_scope: security-governance
status: approved
last_reviewed: 2026-12-11
---
# Documentation Content Strategy & Success Metrics

| Strategy Metadata | Details |
| :--- | :--- |
| **Document ID** | `STRAT-DOC-001` |
| **Effective Date** | December 11, 2026 |
| **Owner** | Lead Technical Writer, Documentation Architecture |
| **Scope** | Cloud-Native Platform, AI/JupyterHub Infrastructure, Modeling & Simulation, Security Operations, and Reference |
| **Review Cycle** | Quarterly |

---

## 1. Strategic Vision

At **ShinCore Technologies**, technical documentation functions as critical operational infrastructure rather than a passive archive. Every runbook, policy, onboarding track, and CLI guide exists to reduce cognitive load during high-pressure events, accelerate engineer onboarding, and enforce repeatable compliance standards.

To achieve these outcomes, ShinCore manages documentation using three core principles:

1. **Intent-Driven Information Architecture:** Organize content strictly around user tasks and operational needs rather than internal team org charts.
2. **Single-Source Structured Data:** Decouple volatile technical data (changelogs, terminology, onboarding journeys, API schemas, and resume builds) into machine-readable YAML, JSON, and Markdown sources.
3. **Automated Quality Gates:** Enforce style, terminology, RAG/SEO metadata, and link integrity automatically in CI/CD before changes reach production.

---

## 2. User-Intent Information Architecture & Taxonomy

ShinCore maps every documentation artifact to one of four distinct functional categories so readers immediately know what to expect on a page:

| Content Category | User Need | ShinCore Section | Representative Artifacts |
| :--- | :--- | :--- | :--- |
| **How-To Guides** | Solve a specific technical task safely | `How-To Guides` | *Modeler Onboarding Manual*, *Kubernetes Microservice Onboarding*, *Local Docs-as-Code Tutorial*, *Running Nmap Discovery Scans* |
| **Operational Procedures** | Execute repeatable workflows under time constraints | `Operational Workflows` | *JupyterHub AI Compute Workspaces*, *Cloud-Native M&S Workloads*, *Security Incident Triage & Escalation Runbook*, *Asana Workflows* |
| **Reference & Standards** | Look up exact facts, flags, or definitions quickly | `Reference` | *ShinCore Enterprise Glossary*, *ShinCore REST API Reference*, *Style Guide & Vocabulary*, *Docs-as-Code CLI Reference* |
| **Governance & Strategy** | Understand policy mandates, risk posture, and system design | `Security & Governance` | *Access Control Policy*, *Password & Key Management Policy*, *AI & RAG Content Architecture*, *Content Strategy & Metrics* |

### Technical SEO & Discoverability Standards

ShinCore enforces repository-level search engine optimization (SEO) standards so both internal search (`@easyops-cn/docusaurus-search-local`) and external crawlers index content accurately:

* **Semantic URL Slugs:** All content directories and files follow lowercase `kebab-case` (`how-to-guides`, `operational-workflows`, `reference`, `security-governance`) aligned with user search intent.
* **Mandatory Metadata Validation:** Every Markdown and MDX page requires structured YAML frontmatter (`title`, `description`, `doc_type`, `system_scope`, `status`, `last_reviewed`), validated automatically in CI (`scripts/validate_docs.py`) to populate HTML `<title>`, `<meta name="description">`, and `llms-full.txt` retrieval headers.
* **Heading Hierarchy & Anchor Integrity:** Pages enforce single-`H1` and logical `H2`–`H3` nesting with automated anchor-slug checks, preventing broken deep links and improving search snippet extraction.

---

## 3. AI-Assisted Content Development, Research & Localization

ShinCore integrates AI-assisted tooling across research, drafting, and publishing workflows while maintaining strict human-in-the-loop verification:

* **AI-Assisted Research & Drafting:** LLMs accelerate specification synthesis, API schema scaffolding, and Python/Node.js automation (`doc_migrator.py`, `validate_docs.py`, `generate-llms-txt.js`). Engineers and writers verify 100% of CLI flags, payloads, and technical claims against source code before merge.
* **RAG & LLM Retrieval Optimization:** Documents use deterministic chunking boundaries, descriptive headings, and standardized terminology—and compile automatically into `llms.txt` and `llms-full.txt` at build time (detailed in [Structuring Docs for RAG & AI Retrieval](./structuring-docs-for-rag-ai-retrieval.md)).
* **Localization & Translation Readiness:** Vale controlled-vocabulary rules (`ShinCore.ControlledVocabulary`) and sentence-length limits (`<= 30 words`) eliminate idioms, ambiguous pronouns, and passive voice. This structure lowers machine-translation error rates and prepares content for Docusaurus `i18n` localization workflows.

---

## 4. Documentation Usability Metrics & KPIs

ShinCore tracks four primary usability and operational metrics each quarter to measure documentation effectiveness and prioritize backlog investments:

| Metric Category | Key Performance Indicator (KPI) | Target Benchmark | Measurement Method & Operational Impact |
| :--- | :--- | :--- | :--- |
| **Operational Speed** | **Runbook Mean Time to Resolution (MTTR) Delta** | **15–25% reduction** in triage duration for documented alert types | Compare incident ticket timestamps before and after publishing standardized triage runbooks. |
| **Findability & SEO** | **Zero-Result Search Query Rate** | **< 5%** of internal portal searches return zero matches | Analyze local search and GoatCounter telemetry monthly; add missing synonyms to `glossary_terms.json`. |
| **Support Efficiency** | **Tier-1 / Escalation Ticket Deflection** | **20% decrease** in repetitive onboarding and access requests | Track `#platform-helpdesk` and `#sec-helpdesk` questions resolved by linking self-service How-To Guides and policies. |
| **Content Freshness** | **90-Day Audit Compliance Rate** | **100%** of `SEV-1` runbooks and active policies verified quarterly | Automated CI checks flag pages whose `last_reviewed` timestamp exceeds 90 days. |

---

## 5. Content Lifecycle & Publishing Workflow Integration

To prevent documentation debt as infrastructure evolves, ShinCore integrates content tools directly into automated publishing pipelines:

1. **Definition of Done (DoD):** Engineers and writers include required runbook or policy updates inside the same pull request as infrastructure or configuration changes.
2. **Automated CI Validation Gates:** Every pull request triggers GitHub Actions to run **Vale** prose linting alongside custom Python structural/link validation (`scripts/validate_docs.py`) and single-source build scripts (`generate-read-times.js`, `generate-llms-txt.js`, `md-to-pdf`).
3. **Subject Matter Expert (SME) Review:** Platform and security engineers verify technical accuracy and command outputs, while the technical writer approves structure, clarity, and taxonomy placement.
4. **Quarterly Content Audits:** At the close of each quarter, the documentation lead conducts a structured audit using GoatCounter engagement metrics and search logs to archive deprecated procedures and prioritize high-traffic content gaps.

### Automated Governance & Publishing Pipeline

```mermaid
flowchart LR
    subgraph CI["Automated CI Quality Gates"]
        direction LR
        PR["<b>1. Pull Request</b><br/>Markdown / YAML"] --> VALE["<b>2. Vale Linter</b><br/>Style & Vocab"]
        VALE -- "Error" --> FIX["Revise Prose"]
        FIX --> VALE
        VALE -- "Pass" --> PY["<b>3. Build Scripts</b><br/>validate_docs & llms.txt"]
    end

    subgraph CD["Review & Release"]
        direction LR
        BUILD["<b>4. Docusaurus Build</b><br/>Site & Search Index"] --> SME["<b>5. SME Review</b><br/>Editorial Approval"] --> DEPLOY["<b>6. Live Deploy</b><br/>Pages + 90-Day Audit"]
    end

    PY --> BUILD
```

---

## 6. Quarterly Roadmap Priorities

* **Q1:** Automate OpenAPI `3.1` specification linting and interactive endpoint sandboxes for the ShinCore REST API.
* **Q2:** Integrate local search-query telemetry and GoatCounter analytics with monthly zero-result gap reports to drive glossary and synonym expansion.
* **Q3:** Introduce automated 90-day freshness alerts in CI (`last_reviewed` threshold checks in `validate_docs.py`) and expand `i18n` localization scaffolding.
* **Q4:** Benchmark RAG retrieval precision across `llms-full.txt` and expand role-based onboarding tracks for multi-tenant platform teams.
