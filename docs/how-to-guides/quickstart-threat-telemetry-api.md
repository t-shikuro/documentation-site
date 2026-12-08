---
id: quickstart-threat-telemetry-api
title: "Quickstart: Query Alerts & Quarantine Hosts via API"
sidebar_label: API Quickstart & Troubleshooting
sidebar_position: 4
description: Authenticate with OAuth 2.0, query active threat alerts, and isolate compromised hosts in under five minutes.
---

# Quickstart: Query Alerts & Quarantine Hosts via API

| Guide Metadata | Details |
| :--- | :--- |
| **Document ID** | `GUIDE-API-001` |
| **Target Audience** | Security Engineers, Security Orchestration, Automation, and Response (SOAR) Developers, Platform Integrators |
| **Estimated Time** | 5 Minutes |
| **OpenAPI Specification** | [Download `shincore-openapi.yaml` (v1.8.0)](pathname:///api/shincore-openapi.yaml) |

---

## 1. Overview

This guide shows you how to authenticate with the **ShinCore Threat Telemetry & Quarantine API** and query open `critical` alerts. You will also isolate a compromised host programmatically. For complete schema definitions, see the [ShinCore REST API Reference](/docs/reference/shincore-rest-api-reference).

### Prerequisites

* An active ShinCore service account with `telemetry:read` and `hosts:quarantine` OAuth scopes.
* `curl` (`7.68+`) or Python `3.10+` with the `requests` library installed.
* Network access to the ShinCore staging sandbox (`https://shincore.internal`).

---

## 2. Step 1: Export Environment Variables

Store your sandbox base URL and short-lived OAuth 2.0 bearer token in shell environment variables so you never hardcode credentials in scripts:

```bash
export SHINCORE_API_URL="https://shincore.internal"
export SHINCORE_TOKEN="eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.sandbox_token"
```

:::warning Security Best Practice
Never commit bearer tokens to Git repositories. Rotate service tokens every 24 hours or revoke exposed credentials immediately via `POST /auth/revoke`.
:::

---

## 3. Step 2: Query Open Critical Alerts

Send a `GET` request to `/alerts` to retrieve uncontained `critical` detections:

```bash
curl -sS -X GET "\${SHINCORE_API_URL}/alerts?severity=critical&status=open&limit=5" \
  -H "Authorization: Bearer \${SHINCORE_TOKEN}" \
  -H "Accept: application/json"
```

### Expected Response (`200 OK`)

```json
{
  "total": 1,
  "limit": 5,
  "alerts": [
    {
      "alert_id": "ALT-2026-8841",
      "host_id": "WKSTN-FIN-042",
      "severity": "critical",
      "status": "open",
      "indicator": "198.51.100.74:443",
      "rule_name": "Outbound C2 Beacon Over Non-Standard TLS",
      "detected_at": "2026-12-07T18:14:22Z"
    }
  ]
}
```

---

## 4. Step 3: Trigger Automated Host Quarantine

Use the `host_id` returned in Step 2 (`WKSTN-FIN-042`) to isolate the endpoint while preserving forensic jump-host access:

```bash
curl -sS -X POST "\${SHINCORE_API_URL}/hosts/WKSTN-FIN-042/quarantine" \
  -H "Authorization: Bearer \${SHINCORE_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Confirmed outbound C2 beacon (ALT-2026-8841)",
    "incident_ticket": "INC-4092",
    "allow_forensic_ssh": true
  }'
```

### Expected Response (`202 Accepted`)

```json
{
  "action_id": "QRT-99104",
  "host_id": "WKSTN-FIN-042",
  "containment_state": "isolating",
  "dispatched_at": "2026-12-07T18:16:05Z"
}
```

---

## 5. Troubleshooting Common API Errors

Use the table below to diagnose and resolve common HTTP error responses returned by the API gateway:

| HTTP Status | `error_code` | Root Cause | Resolution |
| :--- | :--- | :--- | :--- |
| **`400 Bad Request`** | `INVALID_PAYLOAD` | Missing required JSON field or invalid `incident_ticket` format. | Verify `incident_ticket` matches `^INC-[0-9]+$` and `reason` is 10–250 characters. |
| **`401 Unauthorized`** | `TOKEN_EXPIRED` | Bearer token exceeded its 60-minute lifetime or was revoked. | Request a fresh token from `https://shincore.internal` and update `SHINCORE_TOKEN`. |
| **`403 Forbidden`** | `INSUFFICIENT_SCOPE` | Token lacks the `hosts:quarantine` OAuth permission scope. | Request the `hosts:quarantine` scope in your service account IAM profile. |
| **`404 Not Found`** | `HOST_NOT_FOUND` | The specified `host_id` does not exist or is offline > 30 days. | Confirm the exact uppercase asset ID in the endpoint inventory before retrying. |
| **`429 Too Many Requests`** | `RATE_LIMIT_EXCEEDED` | Client exceeded the 120 requests/minute threshold. | Implement exponential backoff honoring the `Retry-After` response header. |

### Verify Connectivity & TLS Handshake

If `curl` fails before returning an HTTP status code, verify DNS resolution and TLS `1.3` negotiation:

```bash
curl -Iv --tlsv1.3 "\${SHINCORE_API_URL}/alerts?limit=1" \
  -H "Authorization: Bearer \${SHINCORE_TOKEN}"
```