---
id: incident-triage-escalation-runbook
title: Security Incident Triage & Escalation Runbook
sidebar_label: Incident Triage Runbook
sidebar_position: 1
description: Standard operating procedure for initial alert validation, severity classification, containment, and escalation within ShinCore Technologies.
slug: /operational-workflows/incident-triage-escalation-runbook
doc_type: operational-workflow
system_scope: security-operations
status: approved
last_reviewed: 2026-12-11
---
# Security Incident Triage & Escalation Runbook

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `SOP-SEC-014` |
| **Owner** | ShinCore Security Operations Center (SOC) |
| **Audience** | Tier 1 & Tier 2 SOC Analysts, Incident Commanders |
| **Review Cycle** | Quarterly |

## Purpose & Scope

This playbook defines the standardized workflow for triaging, classifying, and escalating security alerts within the **ShinCore Technologies** hybrid-cloud environment. Following this procedure ensures consistent initial evidence preservation, prevents alert fatigue delays, and establishes clear escalation timelines during active security events.

:::warning Evidence Preservation First
Never reboot a compromised host or terminate active malicious processes before capturing volatile memory and active network connection states, unless directed by an Incident Commander to prevent imminent data destruction.
:::

---

## Step 1: Acknowledge and Validate the Alert

When a high-priority alert triggers in the ShinCore SIEM (`siem.shincore.internal`), complete initial validation within **10 minutes** of alert generation.

1. **Assign the ticket:** Claim the alert in the incident queue to prevent duplicate investigation.
2. **Verify alert telemetry:** Inspect the raw event payload for source IP, destination host, user identity, and timestamp (UTC).
3. **Rule out known false positives:** Cross-reference the activity against the **Authorized Maintenance & Penetration Testing Schedule** (`#sec-maintenance-log`).
   * *If authorized:* Document the maintenance ticket ID in the alert notes, close as **Benign Positive**, and stop here.
   * *If unauthorized or unverified:* Proceed immediately to **Step 2**.

---

## Step 2: Classify Incident Severity

Assign a severity level (`SEV-1` through `SEV-4`) based on business impact, data sensitivity, and active lateral movement.

| Severity | Classification | Criteria & Indicators | Initial Response SLA | Escalation Target |
| :--- | :--- | :--- | :--- | :--- |
| **SEV-1** | **Critical** | Active ransomware, confirmed exfiltration of Restricted data, or domain controller compromise. | **15 minutes** | Incident Commander + CISO |
| **SEV-2** | **High** | Confirmed malware execution on a production server, compromised privileged credentials, or active brute-force success. | **30 minutes** | Tier 2 Lead + Security Engineering |
| **SEV-3** | **Medium** | Isolated endpoint malware quarantined by EDR, suspicious phishing click without credential entry, or policy violation. | **2 hours** | Tier 2 Analyst Queue |
| **SEV-4** | **Low** | Unsuccessful reconnaissance scans, blocked commodity malware, or minor configuration drift. | **24 hours** | Standard Ticket Backlog |

### Escalation Decision Flowchart

```mermaid
flowchart TD
    A["<b>SIEM Alert Triggered</b>"] --> B(["Validate Alert: True Positive?"])
    B -- "No" --> C["Document & Close as Benign Positive"]
    B -- "Yes" --> D(["Assess Blast Radius & Data Exposure"])
    D -- "Active Breach / Domain Compromise" --> E["<b>SEV-1: Critical</b><br/>Page IC + CISO (15m)"]
    D -- "Production Malware / Priv Creds" --> F["<b>SEV-2: High</b><br/>Escalate to Tier 2 Lead (30m)"]
    D -- "Contained EDR / Policy Violation" --> G["<b>SEV-3: Medium</b><br/>Route to Tier 2 Queue (2h)"]
    D -- "Unsuccessful Scan / Minor Drift" --> H["<b>SEV-4: Low</b><br/>Log to Backlog (24h)"]
    E --> I["Capture Volatile Forensics & Quarantine Host"]
    F --> I
    I --> J["Execute SITREP Handoff & Schedule 72h RCA"]
```

---

## Step 3: Collect Initial Host & Network Artifacts

Before isolating an affected Linux endpoint, gather baseline triage artifacts so downstream responders have an intact timeline.

1. Connect to the target host via the hardened jump server (`bastion.shincore.internal`).
2. Run the following read-only diagnostic commands and save the output to your encrypted case workspace:

   ```bash
   # Capture active network connections and listening sockets
   ss -tunap > /tmp/triage_netstat_$(date -u +%Y%m%dT%H%M%SZ).txt

   # Capture running processes with full command-line arguments
   ps auxwwf > /tmp/triage_ps_$(date -u +%Y%m%dT%H%M%SZ).txt

   # Check recent authentication successes and failures
   last -n 25 > /tmp/triage_auth_$(date -u +%Y%m%dT%H%M%SZ).txt
   ```

3. Transfer the captured `.txt` artifacts to the central evidence vault (`evidence.shincore.internal`) and verify the SHA-256 checksums.

---

## Step 4: Execute Initial Containment (`SEV-1` & `SEV-2`)

If the incident is classified as **SEV-1** or **SEV-2**, isolate the affected asset from lateral network paths while preserving administrative access for forensics.

1. **Network Quarantine:** Apply the `quarantine-strict` security group via the ShinCore CLI (or the [ShinCore REST API Reference](/docs/reference/shincore-rest-api-reference#4-quarantine-a-compromised-host)) to block outbound internet and east-west internal traffic:

   ```bash
   shincore-sec isolate --host <hostname> --policy quarantine-strict --ticket <INC-ID>
   ```

2. **Identity Containment:** If a user or service account is implicated, revoke active session tokens and force a credential reset in accordance with the [Enterprise Access Control Policy](/docs/security-governance/access-control-policy#31-account-management-ac-2):

   ```bash
   shincore-iam revoke-sessions --user <username> --reason "<INC-ID> containment"
   ```

:::caution Service Account Dependencies
Before disabling a production service account (`svc-*`), check the **Critical Service Dependency Matrix** to confirm whether automated failover is required. Notify the on-call infrastructure engineer before revoking production service credentials.
:::

---

## Step 5: Escalate and Perform Structured Handoff

For **SEV-1** and **SEV-2** incidents, page the designated escalation lead immediately after initiating containment.

1. **Open a dedicated war-room channel:** Create `#inc-<ticket-number>` in the incident response platform.
2. **Post the Situation Report (SITREP) summary** using this exact structure so incoming responders can act without re-reading raw logs:

   ```text
   INCIDENT HANDOFF SUMMARY — [INC-XXXX]
   • Severity: SEV-X
   • Affected Assets: <Hostname(s) / IP(s) / Accounts>
   • Attack Vector / Indicator: <Brief summary of initial trigger>
   • Containment Taken: <Host isolated / Tokens revoked / Pending>
   • Evidence Location: <Vault path + SHA-256 hash>
   • Next Recommended Action: <e.g., Memory dump & root cause trace>
   ```

3. **Confirm verbal or direct acknowledgment:** Do not close your shift or leave the queue until the receiving Tier 2 Lead or Incident Commander explicitly acknowledges ownership in the incident channel.

---

## Post-Incident Follow-Up

Once the incident is resolved and normal operations are restored:
* Update the SIEM detection rule if tuning is required to reduce false positives.
* Schedule a blameless **Post-Incident Root Cause Analysis (RCA)** within **72 hours** for all `SEV-1` and `SEV-2` events.
