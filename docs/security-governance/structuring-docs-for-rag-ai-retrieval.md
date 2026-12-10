---
id: structuring-docs-for-rag-ai-retrieval
title: Structuring Technical Documentation for Enterprise RAG & AI Retrieval
sidebar_label: AI & RAG Content Architecture
sidebar_position: 8
description: Engineering and editorial standards for structuring Markdown, YAML frontmatter, and semantic chunk boundaries to improve Retrieval-Augmented Generation (RAG) accuracy across ShinCore Technologies.
---

# Structuring Technical Documentation for Enterprise RAG & AI Retrieval

| Standard Metadata | Details |
| :--- | :--- |
| **Document ID** | `STD-DOC-AI-002` |
| **Effective Date** | December 3, 2026 |
| **Owner** | Lead Technical Writer, Documentation Architecture |
| **Audience** | Technical Writers, Security Engineers, AI Platform Maintainers |
| **Review Cycle** | Quarterly |

:::info Live Implementation on This Portal
This documentation site automatically compiles clean, stripped-MDX knowledge corpora at build time via `scripts/generate-llms-txt.js`:
* **[`llms.txt`](pathname:///llms.txt)** — Structured Markdown index following the `llmstxt.org` specification.
* **[`llms-full.txt`](pathname:///llms-full.txt)** — Complete concatenated documentation corpus for direct LLM context injection and RAG ingestion.
:::

---

## 1. Purpose & Operational Context

At **ShinCore Technologies**, internal Security Operations Center (SOC) analysts and platform engineers query an internal Retrieval-Augmented Generation (RAG) assistant (`ask-shincore`) during live incident triage and infrastructure maintenance. Because RAG pipelines slice Markdown files into discrete vector chunks before passing them to a Large Language Model (LLM), poorly structured documentation causes **context fragmentation**, **outdated policy retrieval**, and **hallucinated remediation steps**.

This standard defines mandatory authoring and information-architecture rules that keep ShinCore documentation deterministic, self-contained, and high-precision for both human readers and vector retrieval pipelines.

---

## 2. How Documentation Structure Impacts RAG Accuracy

```mermaid
flowchart LR
    MD["Structured Markdown +<br/>YAML Frontmatter"] --> CHUNK["Header-Aware Chunker<br/>(H2 / H3 Semantic Splits)"]
    CHUNK --> META["Metadata Enrichment<br/>(doc_id, severity, system_scope)"]
    META --> VEC["Vector Index<br/>(Hybrid Semantic + Keyword)"]
    VEC --> RETRIEVE["Top-K Filtered Retrieval<br/>(Excludes Deprecated Docs)"]
    RETRIEVE --> LLM["Grounded AI Response<br/>(Cited Runbook & CLI Steps)"]
```

When a documentation file relies on ambiguous pronouns, unlabelled tables, or buried caveats, a vector chunker separates the warning from the command—causing an AI assistant to recommend unsafe production steps.

---

## 3. Core Authoring Rules for AI-Ready Documentation

### 3.1 Enforce Explicit YAML Frontmatter Metadata
RAG ingestion pipelines index YAML frontmatter fields as **pre-retrieval metadata filters**. Every Markdown and MDX file in `docs/` must include descriptive frontmatter so the retriever can scope answers by domain, document type, and lifecycle status:

```yaml
---
id: incident-triage-escalation-runbook
title: Security Incident Triage & Escalation Runbook
sidebar_label: Incident Triage Runbook
description: Standard operating procedure for alert validation, SEV-1 to SEV-4 classification, containment, and escalation within ShinCore Technologies.
doc_type: runbook
system_scope: soc-operations
status: approved
last_reviewed: 2026-12-03
---
```

* **Filter Deprecated Content:** Ingestion jobs exclude any document where `status: deprecated` or `status: draft`, preventing retired procedures from polluting search results.
* **Write High-Signal `description` Fields:** Summarize the exact system, user role, and task outcome in 140–160 characters to anchor document-level embeddings.

---

### 3.2 Design Self-Contained Semantic Sections (`H2` & `H3`)
ShinCore's ingestion pipeline splits Markdown documents along **`H2` (`##`)** and **`H3` (`###`)** boundaries (targeting `400–700` tokens per chunk). Each heading section must remain understandable even when retrieved in isolation:

* **Use Descriptive, Context-Rich Headings:** Avoid generic headings like `Overview`, `Steps`, or `Notes`. Specify the system and action in the heading itself (for example, `## Step 4: Execute Initial Host Containment (SEV-1 & SEV-2)`).
* **Eliminate Cross-Chunk Pronoun References:** Never open a section with *"Run the command above"* or *"This setting overrides the previous step."* Restate the exact tool, flag, or hostname explicitly.
* **Keep Warnings Attached to Commands:** Place `:::warning` or `:::caution` admonitions immediately inside the same `H2`/`H3` section as the destructive command so the chunker never separates the safety constraint from the CLI snippet.

---

### 3.3 Write Atomic, Unambiguous Prose
Ambiguous phrasing degrades both human comprehension and vector similarity scoring:

| Authoring Pattern | Avoid (High Retrieval Ambiguity) | Approved (Self-Contained & Deterministic) |
| :--- | :--- | :--- |
| **Pronouns & References** | *"If it fails, restart the service using the flag mentioned earlier."* | *"If `tel-gw-01` fails TLS validation, restart the `shincore-telemetry` daemon with `--tls-min=1.3`."* |
| **Conditional Logic** | *"Depending on severity, escalate quickly."* | *"For `SEV-1` incidents, page the Incident Commander and CISO within **15 minutes**."* |
| **Acronyms & Terminology** | Mixing `2FA`, `two-step`, and `MFA` across guides. | Enforce **MFA** consistently via ShinCore's controlled vocabulary and `glossary_terms.json`. |
| **Table Structure** | Multi-level merged cells or unlabeled columns. | Flat, single-header Markdown tables where every row repeats its primary entity key. |

---

### 3.4 Pair Code Blocks with Explicit Inputs and Expected Outputs
LLMs achieve significantly higher answer accuracy when command blocks include full context:

1. **State the Target Host & Privilege Level:** Specify whether a command runs on `bastion.shincore.internal` or a local workstation, and whether `sudo` is required.
2. **Use Complete Flags Over Short Aliases:** Prefer explicit flags (`--policy quarantine-strict`) in runbooks when clarity aids both human auditing and keyword retrieval.
3. **Include Expected Output Blocks:** Follow diagnostic commands with a `text` or `json` output block so the RAG assistant can help engineers distinguish normal output from failure states.

---

### 3.5 Publish Machine-Readable `/llms.txt` Corpora at Build Time
Standard HTML documentation pages wrap technical prose in navigation menus, JavaScript bundles, and styling markup that consume context tokens and degrade agentic retrieval. To support AI coding assistants and external RAG ingestion pipelines cleanly, ShinCore publishes two standardized Markdown artifacts at the site root following the `llmstxt.org` specification:

* **`/llms.txt` (Curated Agent Index):** Provides a top-level `H1` project title, summary blockquote, and `H2`-grouped bullet lists pairing each page's canonical URL with its YAML frontmatter `description` for selective, on-demand retrieval.
* **`/llms-full.txt` (Complete Plain-Text Corpus):** Concatenates all approved documentation pages into a single stripped-Markdown file—removing MDX `import` statements, JSX component tags, and HTML comments at build time via `scripts/generate-llms-txt.js` so downstream vector pipelines ingest clean prose and code blocks directly.

---

## 4. Before & After: Refactoring a Section for RAG Precision

### Before (Fragmented Context & Pronoun Drift)
```markdown
### Containment

If it is confirmed as critical, isolate it right away using the CLI tool from Step 1. Make sure you don't lock yourself out of SSH.
```
*Why this fails in RAG:* If retrieved alone, the LLM does not know what *"it"* refers to, what *"critical"* means (`SEV-1`), which CLI binary to run, or how to preserve SSH access.

### After (Self-Contained Semantic Chunk)
````markdown
### Step 4: Isolate a Compromised Linux Host (`SEV-1` & `SEV-2`)

For confirmed `SEV-1` or `SEV-2` incidents, isolate the compromised host from lateral network traffic using `shincore-sec` while preserving encrypted SSH access from `bastion.shincore.internal`:

```bash
shincore-sec isolate --host <hostname> --policy quarantine-strict --ticket <INC-ID>
```
````

*Why this succeeds in RAG:* Every entity (`SEV-1`, `shincore-sec`, `quarantine-strict`, `bastion.shincore.internal`) is co-located inside a single `H3` chunk.

---

## 5. Automated Governance & Retrieval Evaluation

ShinCore validates AI-readiness continuously using two automated feedback loops:

1. **CI/CD Linting (`Vale` + Schema Checks):** GitHub Actions runs Vale on every pull request to enforce controlled vocabulary (`glossary_terms.json`) and active voice, ensuring canonical terms match vector index synonyms.
2. **Monthly Golden-Query Evaluation:** The documentation lead tests 25 representative SOC and developer prompts against `ask-shincore` monthly—measuring **Citation Accuracy** (target: `≥ 95%` grounded in approved docs) and **Zero-Hallucination Rate** (`100%` on `SEV-1` containment commands).
