---
id: autonomous-sensor-deployment-guide
title: "Autonomous Edge Sensor Deployment & Safety Runbook"
sidebar_label: Autonomous Edge Sensor Deployment
sidebar_position: 3
description: Field deployment, safety verification, edge compute provisioning, and telemetry validation runbook for ShinCore autonomous perimeter sensor nodes.
doc_type: operational-workflow
system_scope: operations
status: approved
last_reviewed: 2026-12-11
---
# Autonomous Edge Sensor Deployment & Safety Runbook

| Runbook Metadata | Details |
| :--- | :--- |
| **Document ID** | `RUN-EDGE-001` |
| **System Scope** | ShinCore Sentinel-X4 Autonomous Edge Sensor Nodes |
| **Target Audience** | Field Robotics Engineers, Edge Infrastructure Operators, Security Operations |
| **Estimated Duration** | 35 Minutes per Node |

:::danger High-Voltage, Optical & Radio Frequency (RF) Hazard
De-energize the primary `48V` Direct Current (DC) power bus before connecting or disconnecting sensor harnesses. Never look directly into active Light Detection and Ranging (LiDAR) emitters or stand within `1.5 meters` of high-gain RF transceivers during transmit tests.
:::

---

## 1. Overview & Deployment Lifecycle

ShinCore **Sentinel-X4** edge nodes combine Electro-Optical / Infrared (EO/IR) cameras, LiDAR scanners, and onboard edge compute to detect perimeter anomalies autonomously. Field operators follow a four-phase sequence to bring each node online safely.

```mermaid
flowchart LR
    A["Phase 1: Hardware &<br/>Safety Inspection"] --> B["Phase 2: Power &<br/>Zero-Trust Provisioning"]
    B --> C["Phase 3: Watchdog &<br/>Geofence Calibration"]
    C --> D["Phase 4: Telemetry &<br/>Containment Verification"]
```

---

## 2. Prerequisites & Pre-Deployment Inspection

Confirm all hardware, security credentials, and diagnostic tools are ready before energizing the sensor enclosure:

### Hardware & Environmental Checks
*   **Enclosure Integrity:** Inspect the IP67 weatherproof housing, desiccant breather valve, and O-ring gaskets for cracks or moisture.
*   **Power Supply:** Verify a regulated `48V` DC power source or IEEE `802.3bt` Power over Ethernet (PoE++) injector.
*   **Grounding:** Attach a `6 AWG` braided copper ground strap from the chassis lug to earth ground (`< 5 ohms` resistance).

### Security & Network Access
*   Your operator workstation SSH key is registered on the field bastion **allowlist**.
*   You have authenticated to the bastion host using phishing-resistant **MFA** (see [Enterprise Password & Cryptographic Key Management Policy](/docs/security-governance/enterprise-password-key-management-policy#22-multi-factor-authentication-mfa)).
*   You hold a site-specific provisioning token stored in **ShinCore Vault** (`secret/edge/provisioning`).

---

## 3. Phase 1: Physical Mounting & Power Verification

1. Mount the Sentinel-X4 gimbal bracket to the mast or structure and torque all four `M8` mounting bolts to `22 Nm`.
2. Connect the shielded fiber-optic uplink to port `SFP1` and the `48V` DC power cable to `PWR-IN`.
3. Energize the power circuit and observe the chassis status LED array:
   * **`PWR` (Solid Green):** Input voltage is stable within `46V–52V` DC.
   * **`SYS` (Blinking Amber -> Solid Green):** Onboard edge compute completed boot self-tests (`60 seconds`).
   * **`LINK` (Solid Blue):** Optical backhaul established at `10 Gbps`.

:::warning Halt Deployment on Fault LEDs
If the `SYS` LED flashes red, cut power immediately and inspect the LiDAR thermal interlock before retrying.
:::

---

## 4. Phase 2: Edge Compute Provisioning & Zero-Trust Registration

1. Open an SSH session from the field bastion to the node's bootstrap management address (`10.240.12.50`):

   ```bash
   ssh operator@10.240.12.50
   ```

2. Run the edge provisioning CLI to enroll the node's Trusted Platform Module (TPM) certificate and enforce **TLS 1.3** mutual authentication:

   ```bash
   sudo shincore-edgectl enroll \
     --node-id "EDGE-PERIM-07" \
     --site "SECTOR-NORTH" \
     --vault-addr "https://vault.shincore.internal" \
     --enforce-tls13
   ```

   Confirm the output displays `TPM attestation succeeded` and `mTLS identity registered`.

3. Verify the local Kubernetes (`K3s`) autonomy workloads are running:

   ```bash
   sudo kubectl get pods -n shincore-autonomy
   ```

   Confirm `sensor-fusion-engine`, `lidar-ingest`, and `telemetry-forwarder` each report `Running` (`1/1 Ready`).

---

## 5. Phase 3: Autonomous Watchdog & Geofence Calibration

Autonomous nodes enforce hardware-level safety boundaries so sensor pan-tilt actuators and RF emitters never exceed authorized operational limits.

1. Load the signed sector geofence and actuation boundary policy onto the node:

   ```bash
   sudo shincore-edgectl policy apply \
     --file /etc/shincore/policies/sector-north-geofence.yaml \
     --verify-signature
   ```

2. Test the hardware fail-safe watchdog timer (`500 ms` heartbeat threshold):

   ```bash
   sudo shincore-edgectl watchdog test --simulate-heartbeat-loss
   ```

   Confirm the node transitions to `SAFE_HOLD` state within `500 ms` and logs `WATCHDOG_TRIP_VERIFIED` before automatically recovering.

---

## 6. Phase 4: Telemetry Stream & Containment Verification

Confirm the node transmits encrypted detections to the central **ShinCore Threat Telemetry & Quarantine API** and responds to remote isolation commands.

1. Query the telemetry endpoint for the node's initial heartbeat alert (see the [ShinCore REST API Reference](/docs/reference/shincore-rest-api-reference)):

   ```bash
   curl -sS -X GET "https://sensors.shincore.internal/v1/nodes/EDGE-PERIM-07" \
     -H "Authorization: Bearer ${SHINCORE_API_TOKEN}" \
     -H "Accept: application/json"
   ```

2. Verify the returned JSON payload lists `"host_id": "EDGE-PERIM-07"` with `"status": "open"`.
3. If an edge node exhibits anomalous Command and Control (C2) traffic during field testing, isolate it immediately using the [Security Incident Triage & Escalation Runbook](/docs/operational-workflows/incident-triage-escalation-runbook).

---

## 7. Field Troubleshooting Matrix

| Symptom | Probable Cause | Corrective Action |
| :--- | :--- | :--- |
| **`LINK` LED remains off** | Dirty fiber ferrule or reversed `TX/RX` polarity. | Clean both LC connectors with a one-click fiber cleaner and swap polarity. |
| **`TPM attestation failed`** | System clock drift exceeds `30 seconds`. | Synchronize the hardware clock via `sudo chronyc makestep` and rerun `enroll`. |
| **`lidar-ingest` in `CrashLoopBackOff`** | Ambient enclosure temperature exceeds `65°C`. | Verify passive heatsink airflow and clear debris from cooling fins. |
| **Telemetry returns `401 Unauthorized`** | Bootstrap service token expired during setup. | Rotate credentials in Vault and restart `telemetry-forwarder`. |
