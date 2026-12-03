---
id: enterprise-password-key-management-policy
title: Enterprise Password & Cryptographic Key Management Policy
sidebar_label: Password & Key Management Policy
sidebar_position: 4
description: Mandatory authentication, password complexity, multi-factor authentication (MFA), and cryptographic key lifecycle standards for ShinCore Technologies.
---

# Enterprise Password & Cryptographic Key Management Policy

| Policy Metadata | Details |
| :--- | :--- |
| **Policy ID** | `POL-IAM-004` |
| **Effective Date** | December 1, 2026 |
| **Owner** | ShinCore Information Security & Identity Governance |
| **Applicability** | All Employees, Contractors, Service Accounts, and Production Systems |
| **Compliance Alignment** | NIST SP 800-63B / NIST SP 800-57 / CIS Controls v8 (Control 5 & 6) |
| **Review Cycle** | Annual |

---

## 1. Purpose & Scope

This policy establishes mandatory standards for creating, storing, rotating, and revoking passwords, Multi-Factor Authentication (MFA) credentials, API tokens, and cryptographic keys across **ShinCore Technologies**. Consistent credential hygiene prevents unauthorized system access, limits lateral movement during security incidents, and satisfies enterprise audit requirements.

---

## 2. Human User Authentication Standards

### 2.1 Password Length & Composition
In alignment with **NIST SP 800-63B**, ShinCore prioritizes password length and breach-list screening over arbitrary character-composition rules:

* **Minimum Length:** All human user passwords must be at least **14 characters** in length (16+ characters recommended using multi-word passphrases).
* **Privileged Accounts:** Administrative and bastion jump-host accounts must use a minimum of **18 characters**.
* **Compromised Credential Screening:** New and updated passwords are automatically checked against known breach dictionaries and prohibited from matching corporate names, usernames, or sequential patterns.
* **No Mandatory Periodic Expiration:** Standard user passwords do not expire on an arbitrary 90-day schedule unless compromise is suspected or confirmed.

### 2.2 Multi-Factor Authentication (MFA)
MFA is mandatory for all interactive sign-ins across ShinCore systems:

* **Privileged & Production Access:** Requires phishing-resistant **FIDO2 / WebAuthn** hardware security keys or platform authenticators.
* **Standard Corporate SSO:** Requires FIDO2/WebAuthn or time-based one-time password (TOTP) authenticator applications.
* **Prohibited Factors:** SMS text messages and unencrypted voice calls are **prohibited** as primary or fallback MFA methods.

### 2.3 Password Storage & Handling
* Users must store corporate passwords exclusively in the ShinCore-approved enterprise password manager.
* Writing passwords in plain-text files, sticky notes, unencrypted scripts, or shared chat channels is strictly prohibited.

---

## 3. Non-Human Identities, API Tokens, & Service Accounts

Automated workloads and service accounts (`svc-*`) must authenticate using short-lived, scoped credentials rather than static passwords.

| Credential Type | Maximum Lifetime | Rotation & Storage Requirement |
| :--- | :--- | :--- |
| **OAuth 2.0 / OIDC Service Tokens** | **24 hours** | Automatically issued and rotated via workload identity federation. |
| **Static API Keys (Legacy Exceptions)** | **90 days** | Must be stored in the central secrets vault (`vault.shincore.internal`) and rotated prior to expiration. |
| **SSH User & Host Certificates** | **8 hours** (User) / **90 days** (Host) | Signed by the internal ShinCore SSH Certificate Authority; persistent `~/.ssh/authorized_keys` files are prohibited in production. |
| **Database Credentials** | **30 days** | Dynamically leased and rotated automatically through the secrets manager. |

### Credential & Token Lifecycle States

```mermaid
flowchart TD
    START(( )) --> PROV["Provisioned<br/>(Issued via ShinCore Vault)"]
    PROV --> ACT["Active<br/>(Scoped & Bound to Workload)"]
    ACT -- "Scheduled Rotation<br/>(24h Token / 30d DB / 90d Key)" --> ROT["Rotated<br/>(New Credential Activated)"]
    ROT --> ACT
    ACT -- "Suspected Exposure<br/>(≤ 15 min SLA)" --> REV["Revoked"]
    ACT -- "TTL Reached<br/>Without Renewal" --> EXP["Expired"]
    REV --> END(( ))
    EXP --> END
```

:::warning Zero Secrets in Version Control
Hardcoding API tokens, private keys, or database connection strings inside Git repositories, `Dockerfile` instructions, or CI/CD YAML files is strictly prohibited. Automated pre-commit hooks and CI scanners will block merges containing detected secrets.
:::

---

## 4. Cryptographic Key & TLS Certificate Lifecycle

### 4.1 Approved Algorithms & Minimum Key Strengths
All encryption keys and digital certificates generated for ShinCore systems must meet or exceed these cryptographic baselines:

* **Symmetric Encryption:** AES-256 (GCM or CBC with HMAC).
* **Asymmetric Encryption & Signing:** RSA-3072 (minimum) or Elliptic Curve Cryptography (ECDSA P-256 / Ed25519).
* **Cryptographic Hashing:** SHA-256 or SHA-384 (`MD5` and `SHA-1` are prohibited for security functions).
* **Transport Layer Security:** **TLS 1.2** minimum; **TLS 1.3** required for all new external and internal endpoints.

### 4.2 Key Separation & Revocation
* **Environment Isolation:** Cryptographic keys and signing certificates must never be shared between production, staging, and development environments.
* **Emergency Revocation:** Any private key, certificate, or token suspected of exposure must be revoked within **15 minutes** of detection in accordance with the [Security Incident Triage & Escalation Runbook](/docs/Operational%20Workflows/incident-triage-escalation-runbook).

---

## 5. Policy Exceptions & Compliance Enforcement

* **Exception Requests:** Legacy systems unable to support modern authentication or rotation timelines require a documented risk acceptance approved by the **Chief Information Security Officer (CISO)**, valid for no more than **180 days**.
* **Automated Auditing:** Identity governance tooling continuously monitors password age, MFA enrollment, and certificate expiration, generating weekly compliance digests for system owners.
* **Non-Compliance:** Unapproved static credentials or expired certificates identified during security assessments are subject to automated revocation.
