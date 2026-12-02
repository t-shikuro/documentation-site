---
title: Enterprise Incident Response Policy (Sample)
sidebar_label: Incident Response Policy
sidebar_position: 2
description: Hypothetical enterprise incident response policy aligned with NIST SP 800-53 Rev. 5 (IR-1 through IR-8) governing security event triage, severity classification, containment, reporting, and post-incident reviews.
---

:::info[Portfolio & Confidentiality Notice]
Due to working strictly in classified spaces, I am unable to host real-world writing samples from previous employment. This document is an original, unclassified sample created for educational and hiring evaluation purposes only, using a fictional organization (*Aegis Meridian Technologies, Inc.*).
:::

## Document Control

| Attribute | Value |
| :--- | :--- |
| **Document ID** | POL-SEC-IR-002 |
| **Version** | 1.4 |
| **Status** | Approved |
| **Effective Date** | November 1, 2026 |
| **Review Cycle** | Annual (or following any Severity 1 security incident) |
| **Policy Owner** | Chief Information Security Officer (CISO) |
| **Control Alignment** | NIST SP 800-53 Rev. 5 (`IR-1`, `IR-2`, `IR-3`, `IR-4`, `IR-5`, `IR-6`, `IR-7`, `IR-8`), NIST SP 800-61 Rev. 3 |

---

## 1. Purpose
This policy establishes the governance framework, authority, and operational requirements for detecting, reporting, containing, eradicating, and recovering from information security incidents affecting **Aegis Meridian Technologies, Inc.** ("the Organization"). Its objective is to minimize operational disruption, protect sensitive data and system integrity, preserve forensic evidence, and satisfy regulatory and contractual notification obligations.

## 2. Scope
This policy applies to:
* **Personnel:** All employees, contractors, interns, temporary staff, and third-party vendors with access to Organizational facilities, networks, or data.
* **Information Assets:** All enterprise networks, cloud environments, endpoints, servers, applications, databases, and corporate mobile devices, regardless of physical location.
* **Incident Types:** All suspected or confirmed security events, including unauthorized access, malware or ransomware infections, denial-of-service (DoS) attacks, data exfiltration, insider threats, compromised credentials, and loss or theft of Organizational hardware.

---

## 3. Policy Statements

### 3.1 Incident Response Plan & Authority (`IR-1`, `IR-8`)
1. **Formal Plan Maintenance:** The CISO must maintain, publish, and annually review an Enterprise Incident Response Plan (`PLN-SEC-IR-001`) detailing operational workflows, escalation trees, and communication protocols.
2. **Command Authority:** During an active security incident, the **Computer Security Incident Response Team (CSIRT)** Lead has delegated authority to isolate compromised hosts, disable user or service accounts, block network traffic, and preserve system states without prior business-unit approval when necessary to prevent active harm.
3. **Out-of-Band Communications:** The CSIRT must maintain a secure, out-of-band communication channel (independent of corporate email and primary chat infrastructure) for coordinating response actions during suspected network or identity compromise.

### 3.2 Incident Reporting (`IR-6`)
1. **Mandatory User Reporting:** All personnel must report suspected security events, phishing attempts, anomalous system behavior, or lost/stolen devices to the Security Operations Center (SOC) immediately—and no later than **1 hour** after discovery—via the internal Security Hotline or incident portal.
2. **Prohibition on Independent Investigation:** Users and non-CSIRT system administrators must **not** attempt to independently investigate, clean, reboot, or delete files on a suspected compromised system, as doing so may destroy volatile forensic evidence or alert an active adversary.
3. **External & Regulatory Notifications:** All external disclosures—including notifications to law enforcement, regulatory bodies, customers, media, or cyber insurance carriers—must be approved by the CISO and General Counsel. Unauthorized external disclosure of incident details is strictly prohibited.

### 3.3 Severity Classification & Triage (`IR-4`, `IR-5`)
All reported security events must be triaged and assigned a severity level within **30 minutes** of detection based on operational impact, data sensitivity, and spread potential:

| Severity | Definition | Initial Response SLA | Executive Escalation |
| :--- | :--- | :--- | :--- |
| **SEV-1 (Critical)** | Confirmed breach of regulated/sensitive data, active ransomware, compromise of privileged domain/cloud identities, or outage of mission-critical systems. | **15 minutes** (24/7) | Immediate notification to CISO, CEO, and General Counsel |
| **SEV-2 (High)** | Targeted intrusion attempt with lateral movement indicators, localized malware infection on internal servers, or unauthorized access to non-public internal data. | **1 hour** | Within **2 hours** to CISO and affected System Owners |
| **SEV-3 (Medium)** | Isolated workstation malware blocked by Endpoint Detection and Response (EDR), successful phishing click with credential reset completed, or policy violation with no data exposure. | **4 hours** | Daily SOC summary briefing |
| **SEV-4 (Low)** | Reconnaissance scanning, blocked spam/phishing campaigns, or minor configuration anomalies with no confirmed compromise. | **1 business day** | Weekly metrics report |

### 3.4 Incident Handling Lifecycle (`IR-4`)
The CSIRT must execute incident response using a structured five-phase lifecycle:
1. **Preparation:** Maintain centralized logging, endpoint telemetry, forensic jump kits, and pre-staged containment playbooks.
2. **Detection & Analysis:** Correlate alerts across Security Information and Event Management (SIEM) and EDR platforms, validate indicators of compromise (IoCs), and establish an immutable incident timeline.
3. **Containment & Evidence Preservation:** Isolate affected systems while capturing volatile memory and disk images in accordance with chain-of-custody procedures before applying destructive remediation.
4. **Eradication & Recovery:** Remove malicious artifacts, revoke compromised credentials, patch root vulnerabilities, and restore systems from verified clean backups with heightened monitoring for **30 days** post-recovery.
5. **Post-Incident Activity:** Conduct a blameless Post-Incident Review (PIR) within **5 business days** of closing any SEV-1 or SEV-2 incident, documenting root cause, detection gaps, and tracked corrective actions.

### 3.5 Incident Tracking & Forensic Integrity (`IR-5`)
1. **Centralized Case Management:** Every confirmed incident must be logged in the enterprise Incident Tracking System with a unique case identifier, timestamps (in UTC), affected assets, containment actions, and final disposition.
2. **Chain of Custody:** All digital evidence collected during SEV-1 and SEV-2 investigations must be hashed (`SHA-256`), logged on a Chain of Custody Form, and stored in an access-controlled evidence vault for a minimum of **3 years** (or longer if subject to a Legal Hold).

### 3.6 Training & Tabletop Exercises (`IR-2`, `IR-3`)
1. **Role-Based Training:** CSIRT members must complete specialized incident handling and forensic training within **30 days** of appointment and annually thereafter.
2. **Tabletop Exercises:** The CISO must conduct at least **two cross-functional tabletop exercises per year** (including executive leadership, Legal, Communications, and IT Operations) to validate escalation paths and update response playbooks.

---

## 4. Roles and Responsibilities

| Role | Responsibilities |
| :--- | :--- |
| **Chief Information Security Officer (CISO)** | Owns this policy, leads executive crisis coordination, and authorizes major service shutdowns alongside executive leadership. |
| **CSIRT Lead** | Directs technical triage, containment, eradication, and recovery operations; assigns incident severity levels; and leads Post-Incident Reviews. |
| **General Counsel / Legal** | Advises on statutory breach notification timelines, law enforcement coordination, regulatory filings, and Legal Hold preservation. |
| **IT & Cloud Infrastructure Teams** | Executes network segmentation, system isolation, credential rotation, and clean backup restoration under CSIRT direction. |
| **All Personnel** | Promptly reports suspected incidents and preserves system state without tampering. |

---

## 5. Exceptions and Compliance
* **Policy Exceptions:** Exceptions to this policy require written justification, compensating controls, and formal sign-off from the CISO and General Counsel.
* **Enforcement:** Failure to report a known security incident, tampering with forensic evidence, or making unauthorized external disclosures may result in disciplinary action up to and including termination of employment or contract revocation.

---

## 6. Related Plans & Procedures
* `PLN-SEC-IR-001`: *Enterprise Incident Response Plan*
* `SOP-SEC-IR-001`: *Compromised Credential Incident Response Runbook*
* `SOP-SEC-IR-003`: *Digital Forensics & Chain of Custody Procedure*
* `FRM-SEC-IR-002`: *Post-Incident Review (PIR) Template*

---

:::tip[Writer's Design Notes (For Hiring Managers)]
* **Consistent Ecosystem:** Uses the same fictional organization (*Aegis Meridian Technologies, Inc.*), document ID taxonomy (`POL-SEC-*`), and cross-referenced SOPs (`SOP-SEC-IR-001`) as the Access Control Policy so reviewers see cohesive documentation architecture.
* **Actionable SLAs:** Replaces ambiguous terms ("immediately," "as soon as possible") with measurable response windows (`15 minutes`, `30 minutes`, `1 hour`, `5 business days`) tied directly to severity tiers.
* **Legal & Forensic Safeguards:** Explicitly addresses non-tampering rules for end users, UTC timestamping, `SHA-256` evidence hashing, and General Counsel sign-off—critical details in regulated and defense-adjacent environments.
:::
