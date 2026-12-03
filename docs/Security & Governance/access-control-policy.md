---
title: Enterprise Access Control Policy
sidebar_label: Access Control Policy
sidebar_position: 1
description: Enterprise access control policy aligned with NIST SP 800-53 Rev. 5 (AC-1 through AC-17) governing identity lifecycle, least privilege, and privileged access for ShinCore Technologies.
---

# Enterprise Access Control Policy

## Document Control

| Attribute | Value |
| :--- | :--- |
| **Document ID** | `POL-SEC-AC-001` |
| **Version** | 2.1 |
| **Status** | Approved |
| **Effective Date** | November 1, 2026 |
| **Review Cycle** | Annual (or upon major architectural change) |
| **Policy Owner** | Chief Information Security Officer (CISO) |
| **Control Alignment** | NIST SP 800-53 Rev. 5 (`AC-1`, `AC-2`, `AC-3`, `AC-5`, `AC-6`, `AC-7`, `AC-11`, `AC-17`) |

---

## 1. Purpose

This policy establishes mandatory requirements for managing user identities, authenticating access, and enforcing authorization boundaries across all information systems owned or operated by **ShinCore Technologies**. Consistent enforcement prevents unauthorized access to sensitive data and system resources while ensuring authorized personnel can perform their duties efficiently.

## 2. Scope

This policy applies to:
* **Personnel:** All full-time and part-time employees, contractors, interns, vendors, and third-party service providers who access ShinCore Technologies systems.
* **Systems:** All on-premises servers, cloud infrastructure, workstations, network devices, applications, databases, and application programming interfaces (APIs) managed by ShinCore Technologies.
* **Accounts:** All human user accounts, privileged administrative accounts, approved shared accounts, and non-human service or machine accounts (`svc-*`).

---

## 3. Policy Statements

### 3.1 Account Management (`AC-2`)

1. **Formal Authorization:** Submit all requests for new accounts or permission changes through the enterprise Identity and Access Management (IAM) ticketing system. Both the user's supervisor and the applicable System Owner must approve requests prior to provisioning.
2. **Unique Identification:** Assign every user a unique identifier (user ID). Shared or generic user accounts are prohibited unless the CISO approves a written operational exception.
3. **Role-Based Access Control (RBAC):** Assign access rights using predefined, role-based access profiles aligned with job functions rather than ad-hoc individual permissions.
4. **Automated Lifecycle Enforcement:**
   * **Transfers:** Managers must submit an access modification request within **24 hours** of a personnel role transfer.
   * **Terminations:** Human Resources must notify Information Security immediately upon separation. For involuntary terminations, IAM revokes all system access **prior to or concurrent with** employee notification. For voluntary separations, IAM revokes access within **4 hours** of departure.
5. **Account Recertification:** System Owners must review and recertify user access privileges **quarterly** for privileged accounts and **semi-annually** for standard user accounts. IAM disables uncertified accounts within **5 business days** of the review deadline.
6. **Inactivity Lockout:** Automated workflows disable accounts inactive for **30 consecutive days** and deprovision and archive accounts inactive for **90 consecutive days**.

### 3.2 Access Enforcement & Least Privilege (`AC-3`, `AC-6`)

1. **Default Deny:** All information systems must enforce a default-deny posture, blocking access to resources unless explicitly permitted by system authorization rules.
2. **Least Privilege:** Grant users and automated processes only the minimum privileges required to complete their assigned tasks.
3. **Privileged Access Management (PAM):**
   * Administrators must maintain separate standard and privileged accounts. Using administrative accounts for routine tasks such as email, web browsing, or document editing is prohibited.
   * Elevated administrative sessions must use Just-in-Time (JIT) privilege elevation with a maximum session duration of **4 hours** and mandatory justification logging.
   * Systems must stream all privileged actions to an immutable, centralized Security Information and Event Management (SIEM) platform.

### 3.3 Separation of Duties (`AC-5`)

1. Divide critical business, financial, and system administration functions among separate individuals to prevent fraud, abuse, or single-point errors.
2. Personnel who write or modify production code must not hold unilateral authority to approve and deploy their own changes into production environments.
3. Personnel who configure system access controls must not audit or approve their own access logs.

### 3.4 Unsuccessful Logon Attempts & Session Controls (`AC-7`, `AC-11`)

1. **Brute-Force Protection:** Systems must automatically lock an account or enforce progressive delays after **5 consecutive failed authentication attempts** within a **15-minute window**. Locked accounts require automated time-based release (minimum **30 minutes**) or helpdesk identity verification.
2. **Session Lock:** Workstations and interactive sessions must automatically initiate an authenticated screen lock after **10 minutes** of user inactivity.
3. **Session Termination:** Remote and privileged sessions must automatically terminate after **60 minutes** of inactivity or **12 hours** of total connection duration, requiring full re-authentication.

### 3.5 Remote Access (`AC-17`)

1. **Approved Channels:** Remote access to internal ShinCore Technologies networks is permitted exclusively through the enterprise Virtual Private Network (VPN) or approved Zero Trust Network Access (ZTNA) gateway.
2. **Multi-Factor Authentication (MFA):** Phishing-resistant MFA (FIDO2/WebAuthn or hardware PKI smartcards) is mandatory for all remote access, cloud console logins, and privileged account authentication in accordance with the [Enterprise Password & Cryptographic Key Management Policy](/docs/Security%20&%20Governance/enterprise-password-key-management-policy).
3. **Endpoint Compliance:** Remote connections are permitted only from company-managed endpoints that pass automated posture checks (active Endpoint Detection and Response [EDR], full-disk encryption, and current OS patch compliance).
4. **Split Tunneling:** Split tunneling on enterprise VPN connections is prohibited so all outbound traffic remains subject to enterprise security inspection.

---

## 4. Roles and Responsibilities

| Role | Responsibilities |
| :--- | :--- |
| **Chief Information Security Officer (CISO)** | Maintains this policy, approves policy exceptions, and oversees enterprise access governance compliance. |
| **System Owners** | Define role-based access matrices for their systems, approve access requests, and complete periodic access recertifications. |
| **Identity & Access Management (IAM) Team** | Provisions, modifies, and revokes accounts in accordance with approved tickets and maintains automated lifecycle workflows. |
| **Supervisors / Managers** | Request access aligned with job duties and promptly report role changes or separations to HR and IAM. |
| **All Personnel** | Safeguard authentication credentials, report suspected account compromise immediately, and comply with all access control requirements. |

---

## 5. Exceptions and Compliance

* **Policy Exceptions:** Exceptions require a formal Risk Acceptance Request documenting business justification, compensating controls, and an expiration date (not to exceed **180 days**), approved in writing by the CISO.
* **Enforcement:** Automated IAM audits and SIEM alerting continuously monitor compliance. Violations may result in immediate access revocation and disciplinary action in accordance with ShinCore Technologies HR policies, up to and including termination or contract cancellation.


---

## 6. Related Standards & Procedures
* `STD-SEC-IA-002`: *Enterprise Identification and Authentication Standard*
* `SOP-SEC-AC-004`: *Quarterly Privileged Access Recertification Procedure*
* `SOP-SEC-IR-001`: *Compromised Credential Incident Response Runbook*

---

:::tip[Writer's Design Notes (For Hiring Managers)]
* **Control Traceability:** Each policy section maps explicitly to NIST SP 800-53 Rev. 5 control identifiers (`AC-2` through `AC-17`) so auditors and engineers can trace requirements directly to compliance baselines.
* **Auditable Metrics:** Timeframes (e.g., *4 hours for voluntary offboarding*, *10-minute session lock*, *5 failed attempts*) use concrete, testable thresholds rather than vague phrasing like "promptly" or "periodically."
* **Separation of Policy vs. Procedure:** Tool-specific clicks and workflow steps are intentionally deferred to linked SOPs (`Section 6`) so the policy remains durable across vendor changes.
:::
