---
id: quickstart-threat-telemetry-api
title: "Quickstart: Query Alerts & Quarantine Hosts via API"
sidebar_label: Threat Telemetry API Quickstart
sidebar_position: 4
description: Authenticate with OAuth 2.0, query active SIEM alerts, and isolate compromised hosts in under five minutes.
doc_type: how-to-guide
system_scope: developer-api
status: approved
last_reviewed: 2026-12-11
---
# Quickstart: Query Alerts & Quarantine Hosts via API

| Guide Metadata | Details |
| :--- | :--- |
| **Document ID** | `GUIDE-API-001` |
| **Target Audience** | Security Engineers, Security Orchestration, Automation, and Response (SOAR) Developers, Platform Integrators |
| **Estimated Time** | 5 Minutes |
| **OpenAPI Specification** | [Download `shincore-openapi.yaml` (v1.9.0)](pathname:///api/shincore-openapi.yaml) |

---

:::tip Interactive Sandbox Available
Want to execute live mock requests directly in your browser? Open the **[Interactive API Playground](/api-explorer)** powered by our OpenAPI 3.1 specification.
:::

## 1. Overview

This guide shows you how to authenticate with the **ShinCore Security Operations API (`v1`)** and query open `SEV-1` alerts. You will also isolate a compromised host programmatically. For complete schema definitions, see the [ShinCore REST API Reference](/docs/reference/shincore-rest-api-reference).

![Three-stage token setup, alert query, and host quarantine request flow](/img/how-to-guides/threat-telemetry-api-flow.jpg)

### Prerequisites

* An active ShinCore service account with `alerts:read` and `hosts:isolate` OAuth scopes.
* `curl` (`7.68+`) or Python `3.10+` with the `requests` library installed.
* Network access to the ShinCore Security Operations Gateway (`https://api.shincore.internal/v1`).

---

## 2. Export Environment Variables

Retrieve a scoped 24-hour OAuth 2.0 bearer token from `vault.shincore.internal` and store it in shell environment variables:

```bash
export SHINCORE_API_URL="https://api.shincore.internal/v1"
export SHINCORE_API_TOKEN="eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.sandbox_token"
```

:::warning Security Best Practice
Never commit bearer tokens to Git repositories. Rotate service tokens every 24 hours or revoke exposed credentials immediately via `POST /tokens/revoke`.
:::

---

## 3. Query Open `SEV-1` Alerts

Send a `GET` request to `/alerts` to retrieve active `SEV-1` detections:

```bash
curl -sS -X GET "${SHINCORE_API_URL}/alerts?severity=SEV-1&status=open&limit=10" \
  -H "Authorization: Bearer ${SHINCORE_API_TOKEN}" \
  -H "Accept: application/json"
```

### Expected Response (`200 OK`)

```json
{
  "count": 1,
  "next_cursor": null,
  "alerts": [
    {
      "alert_id": "ALT-2026-8841",
      "severity": "SEV-1",
      "status": "open",
      "rule_name": "Unauthorized TLS Downgrade Attempt",
      "host_id": "tel-gw-01.shincore.internal",
      "source_ip": "198.51.100.42",
      "detected_at": "2026-12-02T17:42:10Z"
    }
  ]
}
```

---

## 4. Trigger Automated Host Quarantine

Use the `host_id` returned in Section 3 (`tel-gw-01.shincore.internal`) to isolate the host while preserving jump-host Secure Shell (SSH) access:

```bash
curl -sS -X POST "${SHINCORE_API_URL}/hosts/tel-gw-01.shincore.internal/quarantine" \
  -H "Authorization: Bearer ${SHINCORE_API_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "incident_id": "INC-2026-0419",
    "reason": "Confirmed anomalous outbound C2 beacon during SEV-1 triage",
    "preserve_bastion_ssh": true
  }'
```

### Expected Response (`202 Accepted`)

```json
{
  "quarantine_id": "QRN-99204",
  "host_id": "tel-gw-01.shincore.internal",
  "status": "isolated",
  "incident_id": "INC-2026-0419",
  "bastion_ssh_allowed": true,
  "enforced_at": "2026-12-02T17:44:05Z"
}
```

---

## 5. Troubleshooting Common API Errors

Use the table below to diagnose and resolve common HTTP error responses returned by the API gateway:

| HTTP Status | `error_code` | Root Cause | Resolution |
| :--- | :--- | :--- | :--- |
| **`400 Bad Request`** | `INVALID_PAYLOAD` | Missing required JSON field or invalid `incident_id` format. | Verify `incident_id` matches `^INC-[0-9]{4}-[0-9]{4}$` and `reason` is 10–250 characters. |
| **`401 Unauthorized`** | `TOKEN_EXPIRED` | Bearer token exceeded its 24-hour lifetime or was revoked. | Retrieve a fresh token from `vault.shincore.internal` and update `SHINCORE_API_TOKEN`. |
| **`403 Forbidden`** | `INSUFFICIENT_SCOPE` | Token lacks the `hosts:isolate` OAuth permission scope. | Request the `hosts:isolate` scope in your service account IAM profile. |
| **`404 Not Found`** | `HOST_NOT_FOUND` | The specified `host_id` does not exist in asset inventory. | Confirm the exact host identifier or internal FQDN before retrying. |
| **`429 Too Many Requests`** | `RATE_LIMIT_EXCEEDED` | Client exceeded the 120 `GET` or 30 `POST` requests/minute limit. | Implement exponential backoff honoring the `X-RateLimit-Remaining` header. |

### Verify Connectivity & TLS Handshake

If `curl` fails before returning an HTTP status code, verify DNS resolution and TLS `1.3` negotiation:

```bash
curl -Iv --tlsv1.3 "${SHINCORE_API_URL}/alerts?limit=1" \
  -H "Authorization: Bearer ${SHINCORE_API_TOKEN}"
```
