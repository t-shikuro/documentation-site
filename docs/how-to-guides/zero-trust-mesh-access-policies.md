---
id: zero-trust-mesh-access-policies
title: "Configuring Zero-Trust Mesh Networking & JSON Access Policies"
sidebar_label: Zero-Trust Mesh & ACL Policies
sidebar_position: 8
description: Step-by-step developer guide for enrolling nodes into the ShinCore encrypted mesh network, assigning identity tags, and enforcing declarative JSON access control policies.
doc_type: how-to-guide
system_scope: network-operations
status: approved
last_reviewed: 2026-12-12
---

| Guide Metadata | Details |
| :--- | :--- |
| **Document ID** | `HTG-NET-ZT-003` |
| **Target Platform** | ShinCore Zero-Trust Mesh (`mesh.shincore.internal`) |
| **Audience** | Infrastructure Engineers, Security Practitioners, Platform Developers |
| **Estimated Time** | 15 minutes |
| **Last Reviewed** | December 12, 2026 |

Traditional perimeter VPNs route all remote traffic through centralized bastion gateways, creating latency bottlenecks and broad lateral-movement risk. The **ShinCore Zero-Trust Mesh** establishes direct, peer-to-peer **WireGuard** encrypted tunnels between authenticated nodes—enforcing identity-based **Access Control Lists (ACLs)** without exposing inbound firewall ports.

---

## 1. How Identity-Based Mesh Routing Works

```mermaid
flowchart LR
    DEV["Developer Laptop<br/>(group:platform-eng)"] <-->|Encrypted WireGuard Tunnel| K8S["Kubernetes API Gateway<br/>(tag:k8s-stage)"]
    DEV -.->|Blocked by Default Deny| DB["Production Telemetry Store<br/>(tag:prod-db)"]
    ML["JupyterHub GPU Worker<br/>(tag:ml-worker)"] <-->|Port 443 / TLS 1.3| STORE["Parquet Feature Store<br/>(tag:feature-store)"]
    CTRL["Mesh Control Plane<br/>(SSO + Key Exchange)"] -.->|Distributes Signed ACLs & Public Keys| DEV
    CTRL -.->|Distributes Signed ACLs & Public Keys| K8S
    CTRL -.->|Distributes Signed ACLs & Public Keys| ML
```

Unlike legacy subnet routing, every node authenticates through **ShinCore SSO** and receives a cryptographic node identity:

* **Control Plane Separation:** The control plane distributes public keys and signed JSON policy rules (`acl-policy.json`), while data packets travel directly between peers over encrypted UDP tunnels.
* **Default-Deny Posture:** Nodes cannot communicate unless an explicit rule in `acl-policy.json` permits the source identity, destination tag, and destination port.
* **Zero Open Inbound Ports:** Nodes traverse NAT and corporate firewalls automatically using outbound-initiated state connections.

---

## 2. Prerequisites

Before enrolling a node or modifying network policies, confirm that:

* **Identity & Access:** You belong to an authorized engineering group in ShinCore SSO with phishing-resistant MFA active (see [Enterprise Password & Cryptographic Key Management Policy](/docs/security-governance/enterprise-password-key-management-policy#22-multi-factor-authentication-mfa)).
* **Workstation CLI Toolchain:** You have installed `shincore-cli` (`v2.4+`) on your workstation or target Linux host (see [Workstation Setup](/docs/how-to-guides/modeler-onboarding-quickstart#2-workstation-setup)).
* **Repository Permissions:** You have write access to the `platform-network-policies` Git repository to submit ACL pull requests.

---

## 3. Enroll a Node into the Encrypted Mesh

1. Authenticate your local workstation or server and register its cryptographic public key with the mesh control plane:

   ```bash
   shincore-cli mesh up --sso --hostname dev-workstation-01
   ```

2. Verify that the node reports `Connected` status and receives a private mesh IPv4/IPv6 address (`100.64.x.x`):

   ```bash
   shincore-cli mesh status
   ```

   Expected output:

   ```text
   NODE                 MESH IP         STATUS      PEER RELAY   LATENCY
   dev-workstation-01   100.64.12.41    Connected   direct       11ms
   k8s-stage-gateway    100.64.10.8     Connected   direct       14ms
   ```

3. For headless infrastructure nodes (such as Kubernetes ingress pods or simulation workers), enroll using a scoped, single-use auth key with an explicit identity tag:

   ```bash
   shincore-cli mesh up \
     --auth-key "$SHINCORE_MESH_AUTHKEY" \
     --advertise-tags tag:k8s-stage \
     --ssh
   ```

---

## 4. Author Declarative JSON Access Policies (`acl-policy.json`)

Define network access rules as version-controlled JSON in `platform-network-policies/acl-policy.json`. Use **groups** for human users and **tags** for non-human workloads so rules remain readable and auditable.

:::warning Avoid Wildcard Destination Ports in Production Rules
Never grant `:*` port access to `tag:prod-*` resources. Scope every production rule to the exact service port (such as `:443` or `:22`) required for the operational workflow.
:::

1. Open `acl-policy.json` and define identity groups, tag ownership, and least-privilege traffic rules:

   ```json
   {
     "groups": {
       "group:platform-eng": ["alex.rivera@shincore.internal", "sam.chen@shincore.internal"],
       "group:ml-research": ["priya.patel@shincore.internal"]
     },
     "tagOwners": {
       "tag:k8s-stage": ["group:platform-eng"],
       "tag:ml-worker": ["group:platform-eng"],
       "tag:feature-store": ["group:platform-eng"]
     },
     "acls": [
       {
         "action": "accept",
         "src": ["group:platform-eng"],
         "dst": ["tag:k8s-stage:443", "tag:k8s-stage:6443"]
       },
       {
         "action": "accept",
         "src": ["group:ml-research", "tag:ml-worker"],
         "dst": ["tag:feature-store:443"]
       }
     ],
     "ssh": [
       {
         "action": "check",
         "src": ["group:platform-eng"],
         "dst": ["tag:k8s-stage"],
         "users": ["ubuntu", "deploy"]
       }
     ],
     "tests": [
       {
         "src": "group:ml-research",
         "accept": ["tag:feature-store:443"],
         "deny": ["tag:k8s-stage:22", "tag:k8s-stage:6443"]
       }
     ]
   }
   ```

2. Run the policy test suite locally to verify that the `"tests"` assertions pass and no restricted ports (`:22`, `:6443`) are exposed to `group:ml-research`:

   ```bash
   shincore-cli net test --file acl-policy.json
   ```

---

## 5. Validate Policy Tests and Deploy via GitOps

1. Run local syntax and unit-test validation against `acl-policy.json`:

   ```bash
   shincore-cli mesh policy test --file acl-policy.json
   ```

   Confirm the CLI reports `✓ Policy schema valid | 2 / 2 assertions passed`.

2. Commit your policy update, open a pull request, and merge to `main` after peer review. Within **10 seconds** of merge, the control plane distributes signed policy updates to all connected nodes without dropping active sessions.

---

## 6. Verification & Troubleshooting

1. Verify peer connectivity and confirm whether traffic flows over a direct peer-to-peer tunnel or an encrypted relay:

   ```bash
   shincore-cli mesh ping k8s-stage-gateway --count 3
   ```

   Expected output:

   ```text
   pong from k8s-stage-gateway (100.64.10.8) via direct UDP in 13.8ms
   pong from k8s-stage-gateway (100.64.10.8) via direct UDP in 12.9ms
   pong from k8s-stage-gateway (100.64.10.8) via direct UDP in 13.1ms
   ```

2. Diagnose common mesh enrollment or ACL denials using the table below:

| Symptom | Root Cause | Resolution |
| :--- | :--- | :--- |
| **`mesh ping` times out with `connection refused` or drops** | No rule in `acl-policy.json` permits the source identity to reach the target tag and port. | Add an explicit `"accept"` entry in `acl-policy.json` and run `shincore-cli mesh policy test`. |
| **`unauthorized tag: tag:k8s-stage`** | The user or auth key lacks permission in `"tagOwners"` to advertise the requested tag. | Add your group to `"tagOwners"` in `acl-policy.json` or generate a pre-tagged auth key. |
| **Traffic routes via `DERP relay` instead of `direct`** | Strict symmetric NAT or corporate firewall blocks inbound UDP hole-punching. | Allow outbound UDP port `41641` on your host firewall or verify `shincore-cli mesh netcheck`. |
