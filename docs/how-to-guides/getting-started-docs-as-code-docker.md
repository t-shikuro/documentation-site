---
id: getting-started-docs-as-code-docker
title: "Getting Started: Running the ShinCore Docs-as-Code Architecture Locally"
sidebar_label: Local Docs-as-Code Tutorial
sidebar_position: 1
description: Step-by-step contributor onboarding tutorial for cloning, running, and validating the ShinCore Technologies Docusaurus portal locally using Docker Compose.
doc_type: how-to-guide
system_scope: platform-engineering
status: approved
last_reviewed: 2026-12-11
---
# Getting Started: Running the ShinCore Docs-as-Code Architecture Locally

Welcome to the **ShinCore Technologies** documentation repository. Instead of editing pages in a legacy wiki, ShinCore manages all documentation as version-controlled Markdown, MDX, YAML, and JSON files inside Git.

In this tutorial, you will launch a live local preview of the documentation portal using **Docker Compose**, modify a structured YAML release note, and verify how automated style and structural validation protect content quality before deployment.

* **Estimated Time:** 10 minutes
* **Audience:** Technical Writers, Documentation Contributors, and Security Engineers

---

## Prerequisites

Before starting, confirm your workstation has these three tools installed:

* **Git** (`2.40+`) for version control
* **Docker Desktop** or **Docker Engine** with the **Docker Compose** plugin (`v2.20+`)
* A code editor such as **Visual Studio Code**

---

## Step 1: Clone the Repository

1. Open your terminal and clone the `documentation-site` repository:

   ```bash
   git clone https://github.com
   cd documentation-site
   ```

2. Inspect the top-level repository layout to see how content, structured data, Python CLI validators, and automated governance rules are organized:

   ```text
   documentation-site/
   ├── .github/workflows/deploy.yml   # CI/CD pipeline (Vale, Python checks, PDF build, & Pages deploy)
   ├── .vale.ini                      # Vale prose-linting configuration
   ├── .vale/styles/ShinCore/         # Custom controlled-vocabulary & active-voice rules
   ├── docs/                          # Lowercase kebab-case Markdown & MDX documentation folders
   ├── scripts/                       # Python structural/link validator & read-time generator
   ├── src/data/                      # Single-source YAML release notes, JSON glossary, & resume.md
   └── docker-compose.yml             # Containerized local preview environment
   ```

---

## Step 2: Start the Local Docusaurus Container

Running Docusaurus inside Docker eliminates host Node.js version conflicts and mirrors the exact build environment used in CI/CD.

1. Build and start the container in detached mode:

   ```bash
   docker compose up -d --build
   ```

2. Verify the container is running and view startup logs:

   ```bash
   docker compose logs -f
   ```

   Wait until the terminal displays `[SUCCESS] Docusaurus website is running at: http://localhost:3000/documentation-site/`.

3. Open **`http://localhost:3000/documentation-site/`** in your browser. Changes you save locally hot-reload automatically.

---

## Step 3: Edit Structured Data (`src/data/releases.yaml`)

ShinCore decouples recurring release notes from React layout code so writers can publish updates without touching JSX.

1. Open `src/data/releases.yaml` in your editor.
2. Add a temporary test entry at the top of the file:

   ```yaml
   - version: "1.8.1-preview"
     date: "2026-12-08"
     added:
       - "Verified local Docs-as-Code hot reloading using Docker Compose."
   ```

3. Save the file (`Ctrl + S` or `Cmd + S`) and navigate to **`http://localhost:3000/documentation-site/release-notes`** in your browser. Confirm your new release card renders automatically at the top of the changelog.
4. Revert your temporary edit before committing:

   ```bash
   git checkout src/data/releases.yaml
   ```

---

## Step 4: Review Automated Quality Gates

Every pull request and push to `main` runs three automated checks in `.github/workflows/deploy.yml` before publishing to GitHub Pages:
<!-- vale off -->
1. **Prose & Controlled Vocabulary Linting (`Vale`):** Scans all files in `docs/` against `.vale/styles/ShinCore/ControlledVocabulary.yml` (blocking deprecated terms such as `whitelist` or `2FA`) and `AvoidPassiveVoice.yml` (highlighting passive phrasing).
<!-- vale on -->
2. **Metadata & Internal Link Validation (`scripts/validate_docs.py`):** Runs a zero-dependency Python CLI check verifying required YAML frontmatter (`title`, `description`), relative links, `/docs/` routes, JSX `<Link>` targets, and `#heading` anchor slugs.
3. **Production Build & Single-Source Artifacts (`npm run build`):** Regenerates reading-time badges, compiles `src/data/resume.md` into `static/resume/Ted_Shin_Resume.pdf`, and builds all MDX components and Mermaid diagrams (`onBrokenLinks: 'throw'`).

:::tip Skip Intentional Anti-Pattern Examples in Vale
When documenting prohibited terms inside style guides or before-and-after editing case studies, wrap those lines in `<!-- vale off -->` and `<!-- vale on -->` HTML comments so Vale ignores intentional examples while linting the rest of the file.
:::

---

## Step 5: Stop the Local Environment

When you finish previewing changes locally, shut down the container cleanly:

```bash
docker compose down
```

---

## Next Steps

* Review the [ShinCore Documentation Style Guide & Controlled Vocabulary](/docs/reference/style-guide) before drafting new articles.
* Explore the [Docs-as-Code CLI Automation Reference](/docs/reference/docs-as-code-cli-reference) to inspect flags and usage examples for `validate_docs.py` and `doc_migrator.py`.
* Read the [Documentation Content Strategy & Success Metrics](/docs/security-governance/content-strategy-and-metrics) brief to see how quarterly audits and search telemetry guide backlog priorities.