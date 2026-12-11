# ShinCore Technologies — Enterprise Documentation Portfolio

**CI/CD Status:** 🟢 [Deploy to GitHub Pages (Passing)](https://github.com/t-shikuro/documentation-site/actions) · **Framework:** 🦖 [Docusaurus v3](https://docusaurus.io) · **Style Governance:** 🧹 [Vale CI/CD](https://vale.sh) · **Validation:** 🐍 Python CLI

**Live Portfolio:** https://t-shikuro.github.io/documentation-site/

An enterprise technical writing and information architecture portfolio built with **Docusaurus v3**, **React/MDX**, **Python**, **Docker**, and **GitHub Actions**. Using a simulated enterprise environment (**ShinCore Technologies**), this repository demonstrates a production-grade **Docs-as-Code** workflow—combining single-source structured data (`YAML`, `JSON`, and `Markdown`), automated prose and structural CI/CD gates (`Vale` and custom Python validators), version-controlled diagrams (`Mermaid.js`), and OpenAPI `3.1` API documentation.

---

## Key Architectural Highlights

* **User-Intent Information Architecture & Dark-Mode DX:** Content is organized by user task and operational mode across lowercase kebab-case directories (`how-to-guides`, `operational-workflows`, `reference`, `security-governance`) rather than internal team structures, paired with a dark-mode default UI (`colorMode.defaultMode: 'dark'`) tailored for developer ergonomics.
* **Spec-Driven REST API & Interactive API Playground:** Includes a machine-readable OpenAPI `3.1.0` specification (`static/api/shincore-openapi.yaml`), multi-language endpoint documentation (`cURL`, `Python`, `JavaScript`) using synchronized Docusaurus `<Tabs>`, a 5-minute developer quickstart with HTTP troubleshooting tables, and an interactive **API Playground** (`/api-explorer` via `@scalar/docusaurus`) backed by a live Postman sandbox mock server.
* **Build-Time AI & RAG Readiness (`llms.txt` & `llms-full.txt`):** Runs `scripts/generate-llms-txt.js` during every build to strip MDX imports and JSX boilerplate, generating a structured Markdown index (`/llms.txt`) and complete plain-text documentation corpus (`/llms-full.txt`) for AI coding assistants and RAG retrieval pipelines.
* **Automated Prose & Vocabulary Governance (`Vale` CI/CD):** Every push and pull request runs `errata-ai/vale-action` against custom `.vale/styles/ShinCore/` rules, enforcing active voice, sentence-length limits (`<= 30 words`), controlled vocabulary (*allowlist*, *blocklist*, *MFA*, *TLS 1.3*), and domain-specific spelling before deployment.
* **Zero-Dependency Python CLI Tooling (`scripts/`):**
  * **Structural & Link Validator (`scripts/validate_docs.py`):** Runs in CI/CD to enforce mandatory YAML frontmatter metadata (`title`, `description`) and verify relative paths, Docusaurus `/docs/` routes, JSX `<Link>` targets, and `#heading` anchor slugs.
  * **Bulk Refactoring Utility (`scripts/doc_migrator.py`):** Performs dry-run-safe literal and regex migrations across Markdown, MDX, and configuration files with `--body-only` frontmatter protection and `--json-report` audit output.
* **Single-Source Structured Content (`YAML`, `JSON` & `Markdown`):**
  * **Automated Release Notes (`src/data/releases.yaml`):** Parsed at build time via `yaml-loader` to render a versioned, accessible changelog at `/release-notes` without duplicating JSX.
  * **Interactive Enterprise Glossary (`src/data/glossary_terms.json`):** Powers a real-time searchable reference with acronym lookup and domain category filters.
  * **Single-Source Resume & CI PDF Build (`src/data/resume.md`):** Renders directly as a web page at `/resume` and compiles automatically into a downloadable PDF (`static/resume/Ted_Shin_Resume.pdf`) via `md-to-pdf` during GitHub Actions builds.
* **Version-Controlled Diagrams & Privacy-First Telemetry:** Embeds theme-aware Light/Dark `Mermaid.js` architecture diagrams and escalation flowcharts directly in Markdown, alongside cookieless SPA route and conversion tracking (`src/theme/Root.js` + GoatCounter) for PDF downloads, API Playground launches, and outbound links.

---

## Featured Documentation Samples

| Category | Sample Document | Focus & Capabilities Demonstrated |
| :--- | :--- | :--- |
| **Operational Workflows** | *Security Incident Triage & Escalation Runbook* | Severity classification (`SEV-1`–`SEV-4`), forensic artifact collection, containment CLI commands, and a Mermaid escalation decision flowchart. |
| **How-To Guides** | *Quickstart: Query Alerts & Quarantine Hosts via API* | End-to-end developer onboarding with OAuth `2.0` authentication, `cURL` examples, OpenAPI `3.1` spec download, and HTTP status troubleshooting. |
| **How-To Guides** | *Local Docs-as-Code Contributor Tutorial* | Step-by-step contributor onboarding for running the containerized Docusaurus environment and testing structured YAML updates locally. |
| **How-To Guides** | *Before & After Content Refactoring Case Study* | Side-by-side editorial transformation turning dense, passive engineering notes into scannable, task-oriented procedures. |
| **How-To Guides** | *Running Authorized Network Discovery Scans with Nmap* | Procedural CLI walkthrough covering host discovery, service enumeration, TLS cipher auditing, and XML/grepable reporting. |
| **Reference & Standards** | *ShinCore Threat Telemetry & Quarantine REST API Reference* | `Bearer` OAuth `2.0` authentication, OpenAPI `3.1` schema integration, synced multi-language request tabs, and structured JSON error payloads. |
| **Reference & Standards** | *Interactive API Playground (`/api-explorer`)* | Live OpenAPI `3.1` browser sandbox (`@scalar/docusaurus`) backed by a Postman mock server for testing endpoints directly in the browser. |
| **Reference & Standards** | *Docs-as-Code CLI Automation Reference* | Command syntax, CLI flags, exit codes, and CI/CD usage examples for `doc_migrator.py` and `validate_docs.py`. |
| **Reference & Standards** | *Documentation Style Guide & Controlled Vocabulary* | Editorial standards, voice/tone rules, and approved terminology enforced automatically by Vale in CI/CD. |
| **Security & Governance** | *Structuring Technical Documentation for Enterprise RAG & AI Retrieval* | Semantic `H2`/`H3` chunking standards, frontmatter metadata filtering, and live build-time `llms.txt` / `llms-full.txt` corpus generation. |
| **Security & Governance** | *Documentation Content Strategy & Success Metrics* | User-intent taxonomy mapping, technical SEO standards, AI-assisted authoring governance, usability KPIs, and quarterly audit workflows. |
| **Security & Governance** | *Systems Security Assessment & Password/Key Policies* | NIST SP 800-53 / 800-63B aligned governance policies, risk matrices, and cluster trust-boundary diagrams. |

---

## Repository Structure

```text
documentation-site/
├── .github/workflows/deploy.yml      # CI/CD pipeline: Vale linting, Python link checks, PDF resume build, & Pages deploy
├── .vale.ini                         # Vale linter configuration & frontmatter/code-block exclusions
├── .vale/styles/
│   ├── ShinCore/                     # Custom ControlledVocabulary.yml, AvoidPassiveVoice.yml, & SentenceLength.yml rules
│   └── config/vocabularies/ShinCore/ # Approved technical & domain terminology accept list
├── docs/
│   ├── how-to-guides/                # API quickstart, contributor tutorials, CLI guides, & editorial refactoring case study
│   ├── operational-workflows/        # Incident triage runbooks & repeatable Asana workflow SOPs
│   ├── reference/                    # Interactive JSON glossary, REST API reference, style guide, Nmap & Python CLI references
│   └── security-governance/          # Content strategy & SEO metrics, RAG/AI retrieval guide, & NIST security policies
├── scripts/
│   ├── doc_migrator.py               # Zero-dependency Python CLI for dry-run-safe bulk Markdown/config refactoring
│   ├── validate_docs.py              # Zero-dependency Python CLI for YAML frontmatter, link, & heading anchor validation
│   ├── generate-read-times.js        # Automated reading-time estimator generating src/data/readTimes.json
│   └── generate-llms-txt.js          # Build-time generator compiling static/llms.txt and static/llms-full.txt
├── src/
│   ├── components/                   # Interactive Glossary, BadgesBar, DocCards, & ShinCorePromo showcase components
│   ├── css/custom.css                # Design tokens, responsive 3x2 grid layout, & theme-aware Mermaid styling
│   ├── data/                         # Single-source releases.yaml, glossary_terms.json, resume.md, & md-to-pdf.config.js
│   ├── pages/                        # Custom React landing page, Release Notes view, Resume view, & Contact page
│   └── theme
│       ├── Root.js                   # Client-side router & conversion event listener for GoatCounter telemetry\n"
│       └── DocItem/Content/index.js  # Per-page AI/RAG quick-action bar (Copy AI Prompt, llms.txt, llms-full.txt)"                 
├── static/
│   ├── api/shincore-openapi.yaml     # Machine-readable OpenAPI 3.1.0 specification
│   ├── img/                          # Brand assets, SVG badges, & social preview cards
│   ├── llms.txt & llms-full.txt      # Auto-generated AI/RAG knowledge index and full plain-text corpus
│   └── resume/                       # CI-compiled downloadable PDF resume output directory
├── docker-compose.yml                # Containerized local Docusaurus development environment
├── docusaurus.config.js              # Site configuration, Scalar API playground, Mermaid, & custom Webpack plugins
└── LICENSE                           # All Rights Reserved portfolio license
```

---

## Local Development with Docker

Run the documentation portal locally inside Docker to avoid host Node.js version conflicts:

```bash
# 1. Clone the repository
git clone https://github.com
cd documentation-site

# 2. Build and start the Docusaurus container
docker compose up -d --build

# 3. Preview the live site (hot-reloads automatically on save)
# Open http://localhost:3000/documentation-site/
```

To stop the local container when finished:

```bash
docker compose down
```

---

## Author

**Ted Shin** — Senior Technical Writer & Information Architect  
* **Live Portfolio:** https://t-shikuro.github.io/documentation-site/
* **LinkedIn:** https://www.linkedin.com/in/ted-s-723a2b95/