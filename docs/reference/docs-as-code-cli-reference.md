---
id: docs-as-code-cli-reference
title: Docs-as-Code CLI Automation Reference
sidebar_label: Docs-as-Code CLI Reference
sidebar_position: 5
description: Command syntax, CLI flags, exit codes, and CI/CD usage examples for ShinCore's doc_migrator.py, validate_docs.py, and generate-llms-txt.js automation utilities.
doc_type: reference
system_scope: developer-reference
status: approved
last_reviewed: 2026-12-11
---
# Docs-as-Code CLI Automation Reference

| Tool Metadata | Details |
| :--- | :--- |
| **Document ID** | `REF-CLI-002` |
| **Runtime** | Python `3.10+` & Node.js `20+` (Standard Library Only — Zero External Dependencies) |
| **Location** | [`scripts/doc_migrator.py`](https://github.com/t-shikuro/documentation-site/blob/main/scripts/doc_migrator.py), [`scripts/validate_docs.py`](https://github.com/t-shikuro/documentation-site/blob/main/scripts/validate_docs.py) |
| **CI Integration** | GitHub Actions ([`.github/workflows/deploy.yml`](https://github.com/t-shikuro/documentation-site/blob/main/.github/workflows/deploy.yml)) & `docusaurus.config.js` |

---

## 1. Overview

ShinCore maintains three zero-dependency automation scripts to automate repository-wide refactoring and enforce structural integrity on every pull request:

* **`doc_migrator.py`:** Executes dry-run-safe literal or regex replacements across Markdown, MDX, and Docusaurus configuration files.
* **`validate_docs.py`:** Verifies required YAML frontmatter metadata, internal file links, JSX `<Link>` targets, and heading anchor fragments before build time.
* **`generate-llms-txt.js`:** Compiles build-time `llms.txt` and `llms-full.txt` AI/RAG retrieval corpora from `docs/`, stripping MDX/JSX syntax and embedding frontmatter metadata headers.

---

## 2. `doc_migrator.py` — Bulk Refactoring CLI

### Synopsis

```bash
python3 scripts/doc_migrator.py --targets <PATHS...> --find <PATTERN> --replace <STRING> [OPTIONS]
```

### Command Flags

| Flag | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `--targets <PATH...>` | Yes | — | One or more file or directory paths to scan (for example, `docs/` or `docusaurus.config.js`). |
| `--find <PATTERN>` | Yes | — | Literal string or regular expression pattern to match. |
| `--replace <STRING>` | Yes | — | Replacement text applied to matched occurrences. |
| `--regex` | No | `false` | Evaluates `--find` as a Python regular expression instead of an escaped literal string. |
| `--body-only` | No | `false` | Preserves YAML frontmatter (`---`) and applies replacements only to Markdown body content. |
| `--apply` | No | `false` | Writes changes to disk. Omitting `--apply` runs a non-destructive dry-run preview. |
| `--json-report` | No | `false` | Outputs a structured JSON audit summary for CI/CD logs. |

### Usage Examples

**Preview a URL path migration (Dry-Run):**

```bash
python3 scripts/doc_migrator.py \
  --targets docs/ docusaurus.config.js \
  --find "/docs/Reference/" \
  --replace "/docs/reference/"
```

**Apply a regex version update to Markdown prose while protecting YAML frontmatter:**

```bash
python3 scripts/doc_migrator.py \
  --targets docs/ \
  --find "shincore-cli\s+v1\.([0-9]+)" \
  --replace "shincore-cli v2.\1" \
  --regex \
  --body-only \
  --apply
```

---

## 3. `validate_docs.py` — Structural & Link Validator

### Synopsis

```bash
python3 scripts/validate_docs.py [--docs-dir <DIR>] [--require-keys <KEY...>]
```

### Command Flags

| Flag | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `--docs-dir <DIR>` | No | `docs` | Root directory containing Markdown and MDX documentation files. |
| `--require-keys <KEY...>` | No | `description doc_type last_reviewed status system_scope title` | Space-separated list of mandatory top-level YAML frontmatter keys. |

### Validation Checks & Exit Codes

`validate_docs.py` ignores fenced code blocks (` ``` `) and external `http(s)://` URLs while enforcing three repository-wide rules:

1. **YAML Frontmatter Completeness:** Confirms every `.md` and `.mdx` file defines required metadata keys (`title`, `description`, `doc_type`, `system_scope`, `status`, `last_reviewed`).
2. **Internal Route Resolution:** Verifies both file-relative links (`./style-guide.md`) and Docusaurus root-relative paths (`/docs/reference/glossary`), including JSX `<Link to="...">` components.
3. **Heading Anchor Verification:** Validates `#section-id` fragments against generated GitHub/Docusaurus heading slugs.

| Exit Code | Status | Meaning |
| :--- | :--- | :--- |
| `0` | **Passed** | All scanned files contain valid frontmatter and zero broken internal links or anchors. |
| `1` | **Failed** | One or more missing frontmatter keys, broken paths, or invalid `#anchor` targets were detected. |

### Usage Examples

**Run standard CI validation across `docs/`:**

```bash
python3 scripts/validate_docs.py --docs-dir docs
```

**Enforce v2.0.0 RAG and governance frontmatter keys (matches `.github/workflows/deploy.yml`):**

```bash
python3 scripts/validate_docs.py \
  --docs-dir docs \
  --require-keys title description doc_type system_scope status last_reviewed
```

---

## 4. `generate-llms-txt.js` — AI/RAG Corpus Generator

### Synopsis

```bash
node scripts/generate-llms-txt.js
```

*(Invoked automatically during `npm start` and `npm run build` via the custom `readTimesPlugin` hook in `docusaurus.config.js`.)*

### Generated Artifacts

`generate-llms-txt.js` recursively scans `docs/**/*.{md,mdx}`, parses YAML frontmatter, strips HTML/Vale comments, `import` statements, and JSX/React component tags, and writes two static files:

| Output File | Standard / Format | Purpose |
| :--- | :--- | :--- |
| `static/llms.txt` | [`llmstxt.org`](https://llmstxt.org) Markdown Index | Provides LLMs and AI coding agents with a structured directory of all guides grouped by top-level category, complete with canonical URLs and descriptions. |
| `static/llms-full.txt` | Concatenated Markdown Corpus | Packages the full cleaned text of every document into a single RAG ingestion file, prefixed with `Source` URLs and `Metadata` (`doc_type`, `system_scope`, `status`, `last_reviewed`) headers. |

### Local Verification

Run the generator standalone and inspect the generated index header:

```bash
node scripts/generate-llms-txt.js
head -n 20 static/llms.txt
```
