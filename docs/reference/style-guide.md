---
id: style-guide
title: ShinCore Documentation Style Guide & Controlled Vocabulary
sidebar_label: Style Guide & Vocabulary
sidebar_position: 2
description: Editorial standards, formatting conventions, voice guidelines, and approved terminology for ShinCore Technologies documentation.
doc_type: reference
system_scope: developer-reference
status: approved
last_reviewed: 2026-12-11
---
# ShinCore Documentation Style Guide & Controlled Vocabulary

This reference defines the editorial standards, formatting rules, and approved terminology used across all **ShinCore Technologies** documentation. Following these conventions ensures consistency across contributors, reduces translation and maintenance overhead, and improves scannability for technical and operational readers.

---

## 1. Voice, Tone, and Grammar

* **Use active voice:** Place the actor before the action so instructions are direct and unambiguous.
  * **Preferred:** "Run the validation script before deploying."
  * **Avoid:** "The validation script should be run before deployment occurs."
* **Write in second person ("you"):** Address the reader directly in procedural guides, tutorials, and runbooks. Reserve first-person plural ("we") for release announcements or policy statements, and keep error descriptions blameless (*"The bearer token is invalid"* rather than *"You entered an invalid token"*).
* **Use imperative verbs for procedural steps:** Start numbered action steps with a strong command verb (`Select`, `Configure`, `Verify`, `Run`) where *"you"* is implied.
* **Use objective, system-focused phrasing in reference docs:** Describe API endpoints, schemas, and CLI flags by what the system does (*"Returns a `200 OK` JSON payload"*) rather than addressing the reader.
* **Keep sentences focused:** Target 15–20 words per sentence. Break complex conditions into bulleted lists or tables rather than multi-clause paragraphs.

---

## 2. Formatting & UI Conventions

Apply consistent inline styling so readers can distinguish interface controls, commands, and file paths at a glance:

| Element Type | Formatting Rule | Example |
| :--- | :--- | :--- |
| **UI Labels & Buttons** | **Bold** using exact interface capitalization | Select **Generate Release Notes**, then select **Save**. |
| **CLI Commands & Flags** | Inline `monospace` code | Run `shincore-sec audit --policy=zero-trust`. |
| **File Paths & Extensions** | Inline `monospace` code | Edit `src/data/releases.yaml` in the root directory. |
| **Environment Variables** | `UPPER_SNAKE_CASE` in `monospace` | Set `SESSION_SIGNING_KEY` before starting the container. |
| **User-Supplied Placeholders** | `<angle-brackets>` in `monospace` | Replace `<hostname>` with your target server FQDN. |
| **Keyboard Shortcuts** | Title case joined by `+` in `monospace` | Press `Ctrl+K` (or `Cmd+K` on macOS) to open search. |

---

## 3. Admonition Usage Standards

Use Docusaurus admonitions (`:::`) sparingly to prevent alert fatigue. Never stack more than two admonitions consecutively.

| Admonition Type | When to Use | Example Scenario |
| :--- | :--- | :--- |
| `:::note` | Supplemental context, scope boundaries, or background clarification. | Explaining that portfolio samples use simulated enterprise data. |
| `:::tip` | Optional shortcuts, best practices, or productivity improvements. | Sharing a keyboard shortcut or Docker layer-caching tip. |
| `:::info` | Prerequisites, version compatibility, or verification criteria. | Listing required permissions before starting a runbook. |
| `:::caution` | Potential misconfigurations, lockfile mismatches, or non-destructive pitfalls. | Warning against running duplicate `npm ci` steps in a `Dockerfile`. |
| `:::warning` | Irreversible actions, data loss risks, or critical security impacts. | Prohibiting host reboots prior to volatile forensic capture. |

---

## 4. Controlled Vocabulary (Preferred vs. Avoided Terms)

Use the approved term on the left across all ShinCore guides, runbooks, and UI copy to maintain terminology consistency and improve search accuracy.

<!-- vale off -->

| Approved Term | Avoid | Usage Rule |
| :--- | :--- | :--- |
| **allowlist / blocklist** | whitelist / blacklist | Use inclusive, descriptive security terminology across all policies and code comments. |
| **Docs-as-Code** | docs as code / Docs As Code | Hyphenate and capitalize `Docs` and `Code` when referring to the methodology. |
| **Multi-Factor Authentication (MFA)** | 2FA / two-factor | Spell out on first mention; use **MFA** thereafter unless referring specifically to two-step verification. |
| **Playbook** | response script | Use for high-level strategic incident response workflows and decision trees. |
| **Runbook** | SOP script / manual steps | Use for tactical, step-by-step operational procedures with executable commands. |
| **Select** | click on / hit / press (for UI) | Use **Select** for buttons, links, and menu items so instructions remain device-agnostic (mouse, touch, keyboard). |
| **Sign in / Sign out** | log in / log out (as verbs) | Use **sign in** for user authentication actions; reserve **log** for system audit logs and telemetry. |
| **Transport Layer Security (TLS)** | SSL | Always refer to **TLS** (specifically TLS 1.2 or TLS 1.3), even when legacy tools name flags `ssl`. |

---
<!-- vale on -->

## 5. Heading & File Naming Conventions

* **File Names:** Use lowercase `kebab-case` with no spaces or underscores (e.g., `incident-triage-escalation-runbook.md`).
* **How-To Guide Titles:** Begin with a gerund (`-ing` verb) describing the user's goal (e.g., *Generating Automated Release Notes from YAML*).
* **Reference Titles:** Name after the subject being looked up (e.g., *ShinCore Enterprise Glossary*, *Nmap Command & Flag Reference*).
* **Sentence vs. Title Case:** Use **Title Case** for page titles (`# H1`) and **Sentence case** (or consistent Title Case within a single document) for subheadings (`## H2`, `### H3`).

---

## 6. AI/RAG Retrieval & Chunking Standards

Structure every page so both human readers and Retrieval-Augmented Generation (RAG) pipelines can extract complete, accurate answers:

* **Write self-contained headings (`H2` / `H3`):** Name sections after the specific concept, task, or error being addressed (for example, *Troubleshooting Kubernetes Pod ImagePullBackOff Errors* rather than *Troubleshooting*) so vector chunks retain context when retrieved in isolation.
* **Eliminate cross-section pronouns:** Name the target CLI tool, resource, or file explicitly inside each section rather than relying on ambiguous references like *"it"* or *"the previous step"* that lose meaning outside the full page.
* **Enforce standardized YAML frontmatter:** Include all required governance fields (`title`, `description`, `doc_type`, `system_scope`, `status`, `last_reviewed`) in every Markdown file so `scripts/validate_docs.py` and `llms-full.txt` can filter content by domain and lifecycle state.
* **Keep JSX/MDX semantic:** Avoid burying core procedural steps or reference tables inside custom interactive React wrappers that strip cleanly out of plain-Markdown `llms.txt` exports.
