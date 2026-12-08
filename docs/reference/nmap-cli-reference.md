---
id: nmap-cli-reference
title: Nmap Command & Flag Quick Reference
sidebar_label: Nmap CLI Reference
sidebar_position: 3
description: Fast-lookup reference for Nmap host discovery, port scanning, service enumeration, NSE scripts, timing templates, and output flags used in ShinCore Technologies.
---

# Nmap Command & Flag Quick Reference

This quick reference lists approved **Nmap** command syntax, scan flags, timing templates, and output options used by **ShinCore Technologies** security engineers during authorized network assessments.

```bash
nmap [Scan Type] [Options] [Target Specification]
```

:::info Looking for a Step-by-Step Walkthrough?
For procedural instructions, authorization rules, and evidence handling, see [Running Authorized Network Discovery Scans with Nmap](/docs/how-to-guides/running-nmap-network-discovery).
:::

---

## 1. Target Specification

| Syntax | Description | Example |
| :--- | :--- | :--- |
| `<IP>` or `<hostname>` | Scans a single IPv4/IPv6 address or fully qualified domain name. | `nmap tel-gw-01.shincore.internal` |
| `<CIDR>` | Scans an entire subnet range using CIDR notation. | `nmap 10.24.10.0/24` |
| `<IP1> <IP2>` | Scans multiple space-separated targets in one execution. | `nmap 10.24.10.14 10.24.10.22` |
| `<octet-range>` | Scans a contiguous range of octets. | `nmap 10.24.10.1-50` |
| `-iL <file>` | Reads target IPs or hostnames from a newline-delimited file. | `nmap -iL targets.txt` |
| `--exclude <targets>` | Excludes specific IPs or ranges from a broader subnet scan. | `nmap 10.24.10.0/24 --exclude 10.24.10.1` |

---

## 2. Host Discovery Flags

| Flag | Name | Behavior & Use Case |
| :--- | :--- | :--- |
| `-sn` | Ping Scan (No Port Scan) | Identifies live hosts without probing ports; ideal for initial subnet sweeps. |
| `-Pn` | Skip Host Discovery | Treats all targets as online; required when firewalls block ICMP ping probes. |
| `-PE` | ICMP Echo Request | Sends standard ICMP Type 8 echo packets to test host reachability. |
| `-PP` | ICMP Timestamp Request | Sends ICMP Type 13 probes to bypass filters that drop standard echo requests. |
| `-PS<ports>` | TCP SYN Ping | Sends empty TCP SYN packets to specified ports (e.g., `-PS22,443`) to detect filtered hosts. |
| `-n` | Disable DNS Resolution | Skips reverse DNS lookups to significantly speed up internal IP scans. |

---

## 3. Port Scan Techniques

| Flag | Scan Type | Privilege Required | Behavior & Operational Notes |
| :--- | :--- | :---: | :--- |
| `-sS` | TCP SYN (Stealth) | `sudo` / `root` | Sends SYN packets and resets before completing the 3-way handshake; fast and default for privileged users. |
| `-sT` | TCP Connect | Unprivileged | Completes the full OS TCP handshake; use when raw socket privileges are unavailable. |
| `-sU` | UDP Scan | `sudo` / `root` | Probes UDP services (such as DNS `53`, NTP `123`, SNMP `161`); significantly slower than TCP scans. |
| `-sA` | TCP ACK Scan | `sudo` / `root` | Maps stateful vs. stateless firewall rules without enumerating open services. |

---

## 4. Port Selection & Service Enumeration

| Flag | Description | Example |
| :--- | :--- | :--- |
| `-p <ports>` | Scans specific comma-separated ports or hyphenated ranges. | `nmap -p 22,443,8000-8443 <target>` |
| `-p-` | Scans all 65,535 TCP/UDP ports (`1-65535`). | `nmap -sS -p- <target>` |
| `--top-ports <n>` | Scans the `<n>` most common ports based on Nmap frequency data. | `nmap --top-ports 1000 <target>` |
| `-sV` | Probes open ports to determine service software and version numbers. | `nmap -sV -p 443,8443 <target>` |
| `--version-intensity <0-9>` | Sets probe aggressiveness (`0` = light, `7` = default, `9` = all probes). | `nmap -sV --version-intensity 5 <target>` |
| `-O` | Enables TCP/IP stack fingerprinting to detect the remote operating system (`sudo` required). | `sudo nmap -O <target>` |

---

## 5. Timing Templates (`-T<0-5>`)

| Flag | Profile Name | ShinCore Operational Guidance |
| :--- | :--- | :--- |
| `-T0` / `-T1` | Paranoid / Sneaky | Ultra-slow serial probing; reserved for specialized IDS evasion testing. |
| `-T2` | Polite | Slows scan pace to minimize bandwidth and target CPU load; recommended for legacy devices. |
| **`-T3`** | **Normal (Default)** | **Standard baseline for ShinCore production subnet assessments.** |
| `-T4` | Aggressive | Faster timeouts and parallelism; approved for staging/lab networks only. |
| `-T5` | Insane | Sacrifices accuracy for raw speed; **prohibited** on ShinCore production networks. |

---

## 6. Approved Nmap Scripting Engine (NSE) Scripts

| Command / Flag | Category | Purpose |
| :--- | :--- | :--- |
| `--script ssl-enum-ciphers` | Cryptographic Audit | Enumerates supported TLS versions (`TLSv1.1`, `TLSv1.2`, `TLSv1.3`) and cipher suite grades. |
| `--script http-headers` | Web Hygiene | Retrieves HTTP response headers to verify `Strict-Transport-Security` and `X-Frame-Options`. |
| `--script ssh2-enum-algos` | Cryptographic Audit | Lists supported SSH key exchange, encryption, and MAC algorithms. |
| `--script banner` | Enumeration | Grabs raw service banners from open TCP ports. |
| `-sC` | Default Safe Scripts | Runs Nmap's default set of non-intrusive discovery scripts. |

---

## 7. Output & Reporting Formats

| Flag | Format | Use Case |
| :--- | :--- | :--- |
| `-oN <file>` | Normal Output | Saves human-readable terminal output for ticket attachments. |
| `-oX <file>` | XML Output | Generates structured XML for ingestion into SIEM, vulnerability scanners, or parsers. |
| `-oG <file>` | Grepable Output | Formats one host per line for rapid `awk`, `grep`, or `cut` CLI extraction. |
| `-oA <basename>` | All Formats | Writes `.nmap`, `.xml`, and `.gnmap` files simultaneously using `<basename>`. |
| `-v` / `-vv` | Verbosity | Prints real-time progress and open ports as they are discovered during long scans. |
| `--reason` | Packet Reason | Displays the specific packet response (such as `syn-ack` or `conn-refused`) behind each port state. |

---

## 8. Port State Definitions

| State | Meaning |
| :--- | :--- |
| **`open`** | An application is actively accepting TCP connections or UDP datagrams on this port. |
| **`closed`** | The target host responded (typically with a TCP `RST`), confirming it is reachable, but no service is listening. |
| **`filtered`** | A firewall, ACL, or packet filter dropped the probe, preventing Nmap from determining whether the port is open or closed. |
| **`unfiltered`** | The port is accessible (seen during `-sA` ACK scans), but Nmap cannot confirm whether it is open or closed. |
