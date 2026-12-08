---
id: docs-as-code-cli-reference
title: Docs-as-Code CLI Automation Reference
sidebar_label: Docs-as-Code CLI Reference
sidebar_position: 5
description: Command syntax, CLI flags, exit codes, and CI/CD usage examples for ShinCore's doc_migrator.py and validate_docs.py automation utilities.
---

# Docs-as-Code CLI Automation Reference

| Tool Metadata | Details |
| :--- | :--- |
| **Document ID** | `REF-CLI-002` |
| **Runtime** | Python `3.10+` (Standard Library Only — Zero `pip` Dependencies) |
| **Location** | [`scripts/doc_migrator.py`](https://github.com/t-shikuro/documentation-site/blob/main/scripts/doc_migrator.py), [`scripts/validate_docs.py`](https://github.com/t-shikuro/documentation-site/blob/main/scripts/validate_docs.py) |
| **CI Integration** | GitHub Actions ([`.github/workflows/deploy.yml`](https://github.com/t-shikuro/documentation-site/blob/main/.github/workflows/deploy.yml)) |

---

## 1. Overview

ShinCore maintains two zero-dependency Python CLI utilities to automate repository-wide refactoring and enforce structural integrity on every pull request:

* **`doc_migrator.py`:** Executes dry-run-safe literal or regex replacements across Markdown, MDX, and Docusaurus configuration files.
* **`validate_docs.py`:** Verifies required YAML frontmatter metadata, internal file links, JSX `<Link>` targets, and heading anchor fragments before build time.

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
| `--require-keys <KEY...>` | No | `description title` | Space-separated list of mandatory top-level YAML frontmatter keys. |

### Validation Checks & Exit Codes

`validate_docs.py` ignores fenced code blocks (` ``` `) and external `http(s)://` URLs while enforcing three repository-wide rules:

1. **YAML Frontmatter Completeness:** Confirms every `.md` and `.mdx` file defines required SEO metadata keys (`title`, `description`).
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

**Enforce custom frontmatter keys (`title`, `description`, `sidebar_position`):**

```bash
python3 scripts/validate_docs.py \
  --docs-dir docs \
  --require-keys title description sidebar_position
```