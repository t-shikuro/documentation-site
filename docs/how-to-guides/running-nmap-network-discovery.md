---
id: running-nmap-network-discovery
title: Running Authorized Network Discovery Scans with Nmap
sidebar_label: Running Nmap Discovery Scans
sidebar_position: 3
description: Step-by-step guide for executing authorized host discovery, service enumeration, and TLS cipher audits with Nmap in ShinCore Technologies.
doc_type: how-to-guide
system_scope: network-operations
status: approved
last_reviewed: 2026-12-11
---
# Running Authorized Network Discovery Scans with Nmap

Security engineers and network administrators use **Nmap** (Network Mapper) to inventory active hosts, verify open ports, and detect unauthorized services across internal subnets. Running consistent, well-scoped scans ensures accurate asset visibility without disrupting production traffic or triggering false-positive intrusion alerts.

This guide walks you through running three standard discovery scans within the **ShinCore Technologies** environment and exporting structured reports for governance review. For full flag, timing-template, and NSE script tables, see the [Nmap Command & Flag Quick Reference](/docs/reference/nmap-cli-reference).

:::warning Authorization Required
Only execute Nmap scans against subnets listed in your approved change ticket and logged in `#sec-maintenance-log`. Unannounced scanning across production segments will trigger `SEV-3` or `SEV-2` SIEM alerts and automated host quarantine.
:::

![Four-stage network discovery, service scan, cipher audit, and cleanup flow](/img/how-to-guides/nmap-discovery-workflow.jpg)

## Prerequisites

Before starting a scan, confirm you have:

* **Nmap v7.95+** installed on an authorized security jump host (`bastion.shincore.internal`) with remote access configured per the [Enterprise Access Control Policy](/docs/security-governance/access-control-policy#35-remote-access-ac-17).
* `sudo` privileges on the scanning host (required for raw-packet SYN stealth scans and OS fingerprinting).
* An approved target CIDR range (for example, `10.24.10.0/24`) and an active maintenance ticket ID.

---

## Step 1: Discover Live Hosts Without Port Scanning

Begin with a lightweight host-discovery sweep (`-sn`) to identify responsive IP addresses before running deeper service probes. This reduces scan duration and avoids probing unused IP space.

1. Connect to `bastion.shincore.internal` via SSH.
2. Run a ping-and-ARP sweep across your target subnet:

   ```bash
   sudo nmap -sn -PE -PP 10.24.10.0/24 -oG live_hosts.gnmap
   ```

   | Flag | Purpose |
   | :--- | :--- |
   | `-sn` | Disables port scanning after host discovery (ping sweep only). |
   | `-PE -PP` | Sends ICMP Echo and Timestamp requests to detect hosts behind basic filters. |
   | `-oG live_hosts.gnmap` | Saves results in grepable format so you can extract active IPs cleanly. |

3. Extract the list of responsive IP addresses into a clean target file (`targets.txt`):

   ```bash
   awk '/Up$/{print $2}' live_hosts.gnmap > targets.txt
   wc -l targets.txt
   ```

---

## Step 2: Enumerate Open Ports and Running Services

Next, scan the confirmed live hosts in `targets.txt` to identify listening TCP ports, service banners, and software versions.

1. Run a SYN stealth scan (`-sS`) with service version detection (`-sV`) and polite timing (`-T3`):

   ```bash
   sudo nmap -sS -sV --top-ports 1000 -T3 -iL targets.txt -oA shincore_service_audit
   ```

   :::tip Timing Templates in Production
   Use **`-T3`** (Normal) or **`-T2`** (Polite) when scanning production infrastructure. Aggressive timing flags (`-T4` or `-T5`) can overwhelm legacy telemetry agents or skew latency metrics.
   :::

2. Review the generated output files in your working directory:
   * `shincore_service_audit.nmap` — Human-readable summary report.
   * `shincore_service_audit.xml` — Structured XML output for SIEM or vulnerability tracker ingestion.
   * `shincore_service_audit.gnmap` — Line-oriented format for quick CLI filtering.

### Expected Output Example

```text
Nmap scan report for tel-gw-01.shincore.internal (10.24.10.14)
Host is up (0.0014s latency).
Not shown: 997 closed tcp ports (reset)
PORT     STATE SERVICE  VERSION
22/tcp   open  ssh      OpenSSH 9.6p1 Ubuntu (protocol 2.0)
443/tcp  open  ssl/http nginx 1.26.1
8443/tcp open  ssl/http nginx 1.26.1

Service detection performed. Please report any incorrect results at https://nmap.org .
```

---

## Step 3: Audit TLS Protocols and Cipher Suites

To verify compliance with [ShinCore's cryptographic policy](/docs/security-governance/enterprise-password-key-management-policy#4-cryptographic-key--tls-certificate-lifecycle) (which prohibits **TLS 1.0** and **TLS 1.1**), run Nmap's `ssl-enum-ciphers` NSE script against HTTPS and telemetry endpoints.

1. Execute the cipher audit against port `443` and `8443`:

   ```bash
   nmap --script ssl-enum-ciphers -p 443,8443 tel-gw-01.shincore.internal
   ```

2. Inspect the script output under each port:
   * **Compliant:** Only `TLSv1.2` and `TLSv1.3` appear, with cipher grades rated `A`.
   * **Non-Compliant:** `TLSv1.0` or `TLSv1.1` appears in the output. Log a remediation ticket referencing `NIST SC-8` before closing your maintenance window.

---

## Step 4: Clean Up Temporary Artifacts

Once you upload your `.nmap` and `.xml` reports to the central evidence repository (`evidence.shincore.internal`), remove temporary scan files from the jump host:

```bash
rm -f live_hosts.gnmap targets.txt shincore_service_audit.*
```

---

## Troubleshooting

| Symptom | Likely Cause | Resolution |
| :--- | :--- | :--- |
| `You requested a scan type which requires root privileges` | `nmap -sS` was run without elevated permissions. | Prefix the command with `sudo`, or use `-sT` (TCP connect scan) if running unprivileged. |
| All hosts report `0 hosts up` on a known active subnet | Host-based firewalls block ICMP Echo packets. | Add `-Pn` to skip host discovery and probe TCP ports directly (for example, `nmap -Pn -p 22,443 <target>`). |
| Service version returns `tcpwrapped` | An access control list (ACL) or TCP wrapper closed the connection immediately after the 3-way handshake. | Verify your jump host IP is on the target's security group allowlist before retrying. |
