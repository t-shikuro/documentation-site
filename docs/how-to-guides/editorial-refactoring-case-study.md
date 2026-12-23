---
id: editorial-refactoring-case-study
title: "Case Study: Refactoring Dense Engineering Notes into Task-Oriented Docs"
sidebar_label: Content Refactoring Case Study
sidebar_position: 3
description: Before-and-after technical editing case study demonstrating information architecture, active voice, controlled vocabulary, and cognitive-load reduction.
doc_type: how-to-guide
system_scope: platform-engineering
status: approved
last_reviewed: 2026-12-11
---
# Case Study: Refactoring Dense Engineering Notes into Task-Oriented Docs

Senior and Staff Technical Writers frequently inherit raw engineering notes, wiki dumps, or incident postmortems written quickly during system rollouts. While technically accurate, unedited drafts often bury critical safety warnings, rely on passive voice, and mix conceptual background with executable steps.

This case study demonstrates how **ShinCore Technologies** audits and refactors a raw engineering handoff note into a production-ready operational procedure.

---

## 1. Editorial Audit Summary

Before rewriting the draft, the technical writer evaluates the source text across five quality dimensions:

<!-- vale off -->

| Quality Dimension | Raw Draft Issue | Refactoring Action |
| :--- | :--- | :--- |
| **Structure & Chunking** | Single 180-word wall of text combining background, prerequisites, commands, and rollback steps. | Separate into scannable sections: **Prerequisites**, numbered **Procedure**, and **Verification**. |
| **Voice & Clarity** | Heavy passive voice (*"should be verified"*, *"is executed by"*), obscuring who performs each action. | Rewrite every step in direct, imperative **active voice** (*"Run"*, *"Verify"*, *"Confirm"*). |
| **Safety & Risk Visibility** | Critical production impact warning is buried at the end of a long paragraph. | Surface high-risk consequences at the top using a Docusaurus `:::warning` admonition. |
| **Controlled Vocabulary** | Uses non-standard terms (*"whitelist"*, *"2FA"*, *"SSL"*, *"click on"*). | Enforce ShinCore Controlled Vocabulary (**allowlist**, **MFA**, **TLS 1.3**, **select**). |
| **Command Formatting** | Inline commands mixed into prose without copyable code blocks or expected output. | Isolate commands in fenced `bash` blocks with annotated flags and verification checks. |

<!-- vale on -->

---

## 2. Before: Raw Engineering Handoff Note

Below is the original unedited note submitted by an infrastructure engineer following a certificate rotation update:

<!-- vale off -->

> **Subject:** FW: Updating the internal telemetry gateway certs before Friday
>
> Hey team, so when the TLS certs on the telemetry gateways (`tel-gw-01` and `tel-gw-02`) are about to expire, a manual rotation has to be performed by whoever is on call because auto-renewal isn't enabled on the legacy DMZ boxes yet. First make sure your SSH key is added to the bastion whitelist and you have logged in using 2FA. Don't restart the nginx service until the new `.pem` bundle has been copied over to `/etc/ssl/shincore/` and validated, otherwise active agent connections will be dropped immediately and trigger a SEV-2 alert! After copying the files from Vault (`vault kv get -field=bundle secret/tel-gw/prod > /etc/ssl/shincore/bundle.pem`), the config syntax should be tested with `nginx -t` and then `systemctl reload nginx` is executed so zero downtime occurs. Finally, click on the Grafana TLS dashboard or run openssl to verify the new expiration date and that old SSL 1.1 connections are still blocked.

<!-- vale on -->

---

## 3. After: Refactored Production Procedure

Here is the refactored procedure published to the **ShinCore Operational Workflows** knowledge base:

> ### Rotating TLS Certificates on Production Telemetry Gateways
>
> Rotate the server TLS certificate bundle on `tel-gw-01` and `tel-gw-02` at least **7 days** before expiration to prevent telemetry ingestion outages.
>
> :::warning Avoid Disrupting Active Agent Connections
> Validate the new certificate bundle with `nginx -t` before reloading the service, and always use `systemctl reload nginx` rather than `restart`. Restarting `nginx` drops active telemetry streams and triggers a `SEV-2` alert.
> :::
>
> #### Prerequisites
>
> * Your jump-host SSH key is registered on the `bastion.shincore.internal` **allowlist**.
> * You have signed in to the jump host using phishing-resistant **MFA**.
> * You hold read permissions for `secret/tel-gw/prod` in **ShinCore Vault**.
>
> #### Procedure
>
> 1. Sign in to `bastion.shincore.internal` and open an SSH session to `tel-gw-01.shincore.internal`.
> 2. Retrieve the updated certificate bundle from Vault and write it to the gateway certificate directory:
>
>    ```bash
>    vault kv get -field=bundle secret/tel-gw/prod | sudo tee /etc/ssl/shincore/bundle.pem > /dev/null
>    sudo chmod 640 /etc/ssl/shincore/bundle.pem
>    ```
>
> 3. Test the `nginx` configuration syntax before applying changes:
>
>    ```bash
>    sudo nginx -t
>    ```
>
>    Confirm the output displays `syntax is ok` and `test is successful`.
>
>    ![Dark-slate SSH terminal on tel-gw-01 showing sudo nginx -t confirmation lines](/img/how-to-guides/tls-rotation-nginx-test.jpg)
>
>
> 4. Reload `nginx` gracefully to apply the updated certificate without dropping active connections:
>
>    ```bash
>    sudo systemctl reload nginx
>    ```
>
> 5. Repeat Steps 1 to 4 on `tel-gw-02.shincore.internal`.
>
> #### Verification
>
> 1. Verify the active certificate expiration date and confirm **TLS 1.3** negotiation from the jump host:
>
>    ```bash
>    openssl s_client -connect tel-gw-01.shincore.internal:443 -tls1_3 < /dev/null 2>/dev/null | openssl x509 -noout -dates
>    ```
>
> 2. Open the **Grafana TLS Certificate Monitor** dashboard, select **Production Gateways**, and confirm both hosts display a green `Valid (> 80 days)` status.
>
>    ![ShinCore Grafana TLS Certificate Monitor dashboard with numbered coral-red callouts on the Production Gateways dropdown and both Valid (> 80 days) status badges](/img/how-to-guides/grafana-tls-monitor.jpg)

---

## 4. Key Takeaways for Technical Teams

* **Verified Technical Precision:** Replaced a broken shell redirection (`>`) with `| sudo tee` plus explicit `chmod 640` permissions, and corrected the non-existent `"SSL 1.1"` reference to **TLS 1.3** (`-tls1_3`), ensuring the procedure is technically accurate and readable.
* **Faster Execution Under Pressure:** Separating prerequisites, numbered steps, and verification checks eliminates back-and-forth reading during live maintenance windows.
* **Reduced Operational Risk:** Moving the `systemctl reload` requirement into a top-level `:::warning` banner prevents accidental service restarts.
* **Automated Style Compliance:** Enforcing [controlled vocabulary guidelines](../reference/style-guide.md#4-controlled-vocabulary-preferred-vs-avoided-terms) (*allowlist*, *MFA*, *TLS 1.3*, *select*) ensures the procedure passes CI/CD **Vale** linting checks and stays searchable across the portal.
