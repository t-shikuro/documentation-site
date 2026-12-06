# ShinCore Technologies — Enterprise Documentation Portfolio

**CI/CD Status:** 🟢 [Deploy to GitHub Pages (Passing)](https://github.com/t-shikuro/documentation-site/actions) · **Framework:** 🦖 [Docusaurus v3](https://docusaurus.io) · **Style Governance:** 🧹 [Vale CI/CD](https://vale.sh)

**Live Portfolio:** https://t-shikuro.github.io/documentation-site/

An enterprise technical writing and information architecture portfolio built with **Docusaurus v3**, **React/MDX**, **Docker**, and **GitHub Actions**. Using a simulated enterprise environment (**ShinCore Technologies**), this repository demonstrates a production-grade **Docs-as-Code** workflow—combining single-source structured data (`YAML` and `JSON`), automated style and controlled-vocabulary linting (`Vale`), version-controlled diagrams (`Mermaid.js`), and multi-language API documentation.

---

## Key Architectural Highlights

* **User-Intent Information Architecture:** Content is organized by user task and operational mode across **How-To Guides**, **Operational Workflows**, **Security & Governance**, and **Reference & Standards** rather than internal team structures.
* **Automated Prose & Vocabulary Governance (`Vale` CI/CD):** Every push and pull request runs `errata-ai/vale-action` against custom `.vale/styles/ShinCore/` rules, enforcing active voice, controlled vocabulary (*allowlist*, *blocklist*, *MFA*, *TLS 1.3*), and domain-specific spelling before deployment.
* **Single-Source Structured Content (`YAML` & `JSON`):**
  * **Automated Release Notes (`src/data/releases.yaml`):** Parsed at build time via `yaml-loader` to render a versioned, accessible changelog at `/release-notes` without duplicating JSX.
  * **Interactive Enterprise Glossary (`src/data/glossary_terms.json`):** Powers a real-time searchable reference with acronym lookup and domain category filters.
* **Version-Controlled Diagrams (`Mermaid.js`):** System architecture diagrams, incident escalation flowcharts, and API execution sequences live directly in Markdown with theme-aware Light and Dark mode styling.
* **Developer-Facing REST API Reference:** Multi-language endpoint documentation (`cURL`, `Python`, `JavaScript`) using synchronized Docusaurus `<Tabs>` and structured JSON error schemas.

---

## Featured Documentation Samples

| Category | Sample Document | Focus & Capabilities Demonstrated |
| :--- | :--- | :--- |
| **Operational Workflows** | *Security Incident Triage & Escalation Runbook* | Severity classification (`SEV-1`–`SEV-4`), forensic artifact collection, containment CLI commands, and a Mermaid escalation decision flowchart. |
| **How-To Guides** | *Local Docs-as-Code Contributor Tutorial* | Step-by-step contributor onboarding for running the containerized Docusaurus environment and testing structured YAML updates locally. |
| **How-To Guides** | *Before & After Content Refactoring Case Study* | Side-by-side editorial transformation turning dense, passive engineering notes into scannable, task-oriented procedures. |
| **How-To Guides** | *Running Authorized Network Discovery Scans with Nmap* | Procedural CLI walkthrough covering host discovery, service enumeration, TLS cipher auditing, and XML/grepable reporting. |
| **Reference & Standards** | *ShinCore Threat Telemetry & Quarantine REST API Reference* | `Bearer` OAuth 2.0 authentication, synced multi-language request tabs, sequence diagrams, and HTTP status error payloads. |
| **Reference & Standards** | *Documentation Style Guide & Controlled Vocabulary* | Editorial standards, voice/tone rules, and approved terminology enforced automatically by Vale in CI/CD. |
| **Security & Governance** | *Documentation Content Strategy & Success Metrics* | User-intent taxonomy mapping, operational KPIs (MTTR delta, zero-result search rate, ticket deflection), and quarterly audit workflows. |
| **Security & Governance** | *Systems Security Assessment & Password/Key Policies* | NIST SP 800-53 / 800-63B aligned governance policies, risk matrices, and cluster trust-boundary diagrams. |

---

## Repository Structure

```text
documentation-site/
├── .github/workflows/deploy.yml      # CI/CD pipeline: Vale prose linting, build validation, & GitHub Pages deploy
├── .vale.ini                         # Vale linter configuration & frontmatter/code-block exclusions
├── .vale/styles/
│   ├── ShinCore/                     # Custom ControlledVocabulary.yml & AvoidPassiveVoice.yml rules
│   └── config/vocabularies/ShinCore/ # Approved technical & domain terminology accept list
├── docs/
│   ├── how-to-guides/                # Onboarding tutorials, CLI guides, & editorial refactoring case study
│   ├── Operational Workflows/        # Incident triage runbooks & repeatable team handoff SOPs
│   ├── Reference/                    # Interactive JSON glossary, REST API reference, style guide, & Nmap reference
│   └── Security & Governance/        # Content strategy brief, systems security assessment, & NIST policies
├── src/
│   ├── components/                   # Interactive Glossary, BadgesBar, & ShinCore environment showcase components
│   ├── css/custom.css                # Design tokens, responsive 3x2 grid layout, & theme-aware Mermaid styling
│   ├── data/                         # Single-source releases.yaml & glossary_terms.json datasets
│   └── pages/                        # Custom React landing page, Release Notes view, & Contact page
├── static/                           # Brand assets, logos, & downloadable PDF resume
├── docker-compose.yml                # Containerized local Docusaurus development environment
└── docusaurus.config.js              # Site configuration, Mermaid integration, & custom yaml-loader plugin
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
