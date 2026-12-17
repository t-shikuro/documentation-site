---
title: AI Agent Governance, Evals & Prompt-Injection Safety
description: Architecture, CI evaluation benchmarks, token-cost budgets, and prompt-injection guardrails for production documentation agents.
doc_type: reference
system_scope: ai-infrastructure
status: approved
last_reviewed: 2026-12-16
---

# AI Agent Governance, Evals & Prompt-Injection Safety

Production coding assistants and retrieval-augmented generation (RAG) agents consume technical documentation directly at runtime. Without automated evaluation gates and sanitization controls, documentation changes introduce silent hallucinations, runaway token costs, or indirect prompt-injection vulnerabilities.

This reference defines the governance controls, CI evaluation harness, and runtime guardrails enforced across the ShinCore documentation corpus (`llms.txt` and `llms-full.txt`).

---

## Architecture & Sanitization Pipeline

Every pull request that modifies Markdown files under `/docs` passes through a three-stage sanitization and evaluation pipeline before updating published agent corpora.

```mermaid
flowchart LR
    A[Markdown PR / MDX Source] --> B[Sanitization & Strip Gate]
    B --> C[Header-Boundary Chunker]
    C --> D[Golden Eval Suite CI]
    D -->|Pass >= 95%| E[Publish llms.txt & llms-full.txt]
    D -->|Fail / Regression| F[Block Merge & Flag Drift]
```

### 1. Indirect Prompt-Injection Guardrails

External contributors or untrusted metadata fields can embed hidden instructions inside HTML comments, raw JSX attributes, or zero-width Unicode characters that hijack downstream LLM agents (such as Claude Code, Cursor, or IDE assistants).

During build-time corpus generation, the ingestion sanitizer enforces four strict rules:

* **Strip Hidden Markup:** Removes all HTML comments (`<!-- ... -->`), `<script>` blocks, and non-whitelisted JSX attributes before writing `llms-full.txt`.
* **Unicode & Control-Character Normalization:** Strips zero-width spaces (`U+200B`), right-to-left override characters (`U+202E`), and non-printable control characters.
* **Imperative Override Detection:** Scans incoming diffs for known jailbreak or instruction-override patterns (for example, `ignore previous instructions`, `system prompt`, or `exfiltrate environment variables`) and fails the CI build on match.
* **Least-Privilege Agent Tooling (`AGENTS.md`):** Restricts repository-scoped coding agents to read-only file inspection and local validation commands (`python3 scripts/validate_docs.py`), prohibiting network calls or secret file access.

---

## Automated Retrieval & Accuracy Evals

To prevent documentation refactors from degrading AI answer quality, CI executes a golden evaluation suite against a pinned benchmark dataset (`evals/golden-queries.yaml`) on every release candidate.

### Evaluation Metrics & Release Thresholds

| Metric | Target Threshold | Measurement Method | Failure Action |
| :--- | :--- | :--- | :--- |
| **Grounded Citation Accuracy** | `>= 96.0%` | Verifies that every CLI flag, API endpoint, and YAML key in the agent response exists verbatim in the cited `llms.txt` section. | Block release; flag drifted heading anchor. |
| **Hallucination / Unsupported Claim Rate** | `<= 2.0%` | Automated LLM-as-a-judge cross-check against retrieved H2/H3 source chunks. | Fail CI check; require explicit prerequisite or reference table update. |
| **Retrieval Precision@3** | `>= 90.0%` | Confirms the canonical guide appears in the top three retrieved chunks for 50 developer intent queries. | Audit YAML frontmatter (`description`, `system_scope`) and H2/H3 wording. |
| **Token Budget per Query** | `<= 4,500 tokens` | Measures average prompt + context window payload size across standard developer workflows. | Split oversized reference pages along H2 boundaries to reduce context bloat. |

### Sample Golden Eval Case (`evals/golden-queries.yaml`)

```yaml
- id: eval-k8s-004
  intent: troubleshooting
  query: "How do I resolve CrashLoopBackOff when deploying a ShinCore worker pod?"
  expected_source: "/docs/how-to-guides/kubernetes-microservice-onboarding#troubleshooting-pod-startup"
  required_assertions:
    - "kubectl describe pod"
    - "SHINCORE_CONFIG_PATH"
    - "exit code 137"
  forbidden_claims:
    - "--force-reset"
  max_context_tokens: 3200
```

---

## Failure Taxonomy & Mitigation Runbook

When a CI evaluation run or production telemetry log surfaces an agent failure, classify the defect using the taxonomy below before editing documentation:

| Failure Mode | Root Cause in Documentation | Remediation Standard |
| :--- | :--- | :--- |
| **Context Fragmentation** | Code block separated from its parent heading or version constraint by arbitrary character chunking. | Restructure under explicit `##` / `###` headers and keep version prerequisites inside the same section. |
| **Ambiguous CLI / API Defaults** | Optional flags omitted from examples, causing agents to invent deprecated parameters. | Document explicit default values and valid enum ranges in a structured Markdown parameter table. |
| **Stale Version Drift** | Release notes updated without updating inline quickstart commands. | Run `python3 scripts/validate_docs.py` in CI to verify version strings across `/docs` and `release-notes.mdx`. |
| **Token Overrun / Latency Spike** | Monolithic 6,000-word guides loaded into agent context for narrow tasks. | Decompose monolithic pages into focused, task-scoped guides under 1,500 words each. |

---

## Cost Governance Controls

* **Tiered Corpus Routing:** Agents route lightweight metadata and navigation queries to the compact index (`llms.txt`, `< 15 KB`) and load full prose (`llms-full.txt`) only when deep code synthesis is required.
* **Deterministic Build Caching:** Corpus generation hashes source Markdown files (`SHA-256`) so CI skips re-indexing unchanged sections, cutting build-time embedding and evaluation API costs by over 70%.
