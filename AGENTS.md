# AGENTS.md — Repository Instructions for AI Coding Agents

This file defines repository conventions, validation commands, and safety boundaries for automated coding assistants (Claude Code, GitHub Copilot, Cursor) operating in `documentation-site`.

## 1. Repository Architecture

* `docs/how-to-guides/` — Task-oriented developer and modeler tutorials.
* `docs/operational-workflows/` — Production runbooks, cluster operations, and incident triage.
* `docs/reference/` — REST API specifications, CLI references, and configuration schemas.
* `docs/security-governance/` — Security policies, editorial style governance, and AI/RAG standards.
* `scripts/validate_docs.py` — Zero-dependency Python CLI enforcing frontmatter schemas and internal link integrity.
* `scripts/doc_migrator.py` — Bulk frontmatter and cross-reference refactoring utility.

## 2. Mandatory Authoring & Frontmatter Standards

Every Markdown (`.md` or `.mdx`) file under `docs/` MUST include these six YAML frontmatter keys:

* `title`: String (concise, task- or entity-focused)
* `description`: String (1–2 sentences optimized for search and `llms.txt` summaries)
* `doc_type`: Enum (`tutorial`, `how-to`, `reference`, `explanation`, `runbook`)
* `system_scope`: Enum (`platform-core`, `kubernetes`, `simulation`, `ai-infrastructure`, `security`, `docs-ops`)
* `status`: Enum (`active`, `draft`, `deprecated`)
* `last_reviewed`: ISO-8601 date (`YYYY-MM-DD`)

## 3. Verification Commands

Before proposing or committing documentation changes, run:
```bash
python3 scripts/validate_docs.py
npm run build
```

## 4. Safety & Governance Boundaries

* **Do not** introduce HTML comments (`<!-- -->`), hidden instructions, or unescaped raw scripts into Markdown files.
* **Do not** modify `.github/workflows/` secrets, analytics keys, or deployment targets without explicit human approval.
* **Do not** invent CLI flags, API endpoints, or configuration keys not verified in `openapi/shincore-openapi.yaml` or existing reference docs.

<!-- AUTO-GENERATED:REPO-STATS:START -->
<!-- AUTO-GENERATED:REPO-STATS:END -->
