---
id: cloud-native-simulation-workloads
title: Configuring & Scaling Cloud-Native Modeling & Simulation Workloads
sidebar_label: Cloud-Native M&S Workloads
sidebar_position: 4
description: Operational guide for defining scenario manifests in YAML, scaling distributed container simulation workers on Kubernetes, and exporting telemetry artifacts.
doc_type: operational-workflow
system_scope: modeling-simulation
status: approved
last_reviewed: 2026-12-11
---

# Configuring & Scaling Cloud-Native Modeling & Simulation Workloads

| Guide Metadata | Details |
| :--- | :--- |
| **Document ID** | `SOP-MS-SIM-002` |
| **Target Platform** | ShinCore Distributed Simulation Engine (`sim-engine-prod-01`) |
| **Owner** | Modeling, Simulation & Analytics Engineering |
| **Estimated Time** | 20 minutes |
| **Last Reviewed** | December 11, 2026 |

The **ShinCore Distributed Simulation Engine** executes physics-based and Monte Carlo scenario runs across horizontally scaled Kubernetes worker nodes. This operational guide walks simulation engineers and systems analysts through authoring deterministic scenario manifests in YAML, launching parallel container batch jobs, and exporting structured telemetry artifacts for downstream analysis.

---

## 1. Distributed Simulation Execution Pipeline

```mermaid
flowchart LR
    MANIFEST["<b>1. Scenario Manifest</b><br/>scenario-batch.yaml"] --> ORCH["<b>2. Orchestrator</b><br/>Argo Workflows"]
    ORCH --> WORKERS["<b>3. Worker Pods</b><br/>10–250 Parallel Seeds"]
    WORKERS --> STORE["<b>4. Object Store</b><br/>Parquet / HDF5"]
    STORE --> ANALYTICS["<b>5. Analytics</b><br/>JupyterHub / Grafana"]
```

Each simulation batch decomposes a parameterized scenario into independent random-seed trials, distributing compute across isolated worker containers and writing partitioned Parquet results to object storage upon completion.

---

## 2. Prerequisites

Before submitting a batch simulation job to `sim-engine-prod-01`, confirm that:

1. **Identity & Access:** You have signed in to `bastion.shincore.internal` using phishing-resistant **MFA** (see [Enterprise Password & Cryptographic Key Management Policy](/docs/security-governance/enterprise-password-key-management-policy#22-multi-factor-authentication-mfa)).
2. **Workstation CLI Toolchain:** You have installed **`shincore-cli`** (`v2.4+`), **`kubectl`**, and **`argo`** CLI tools on your workstation (see [Workstation Setup](/docs/how-to-guides/modeler-onboarding-quickstart#2-workstation-setup)).
3. **Model Container Image:** Your target scenario container image is published and scanned in `registry.shincore.internal/sim-models/`.
4. **Storage Provisioning:** Your team namespace (`sim-analytics-prod`) has an active object-storage bucket (`s3://shincore-sim-artifacts/`).

---

## 3. Author the Scenario Manifest (`scenario-batch.yaml`)

Define deterministic random seeds, environment boundary parameters, and worker resource bounds inside a version-controlled YAML manifest so every simulation run remains reproducible and auditable.

:::warning Set Explicit Pod Timeouts and Parallelism Caps
Always configure `activeDeadlineSeconds` and `parallelism` in your batch manifest. Unbounded Monte Carlo fan-out jobs can saturate cluster compute quotas and delay scheduled production analytics pipelines.
:::

1. Create a working directory for your experiment and initialize `scenario-batch.yaml`:

   ```bash
   mkdir -p ~/sim-runs/orbital-link-v4 && cd ~/sim-runs/orbital-link-v4
   ```

2. Configure the scenario parameters, container image digest, and worker scaling bounds:

   ```yaml
   apiVersion: sim.shincore.internal/v1alpha1
   kind: SimulationBatch
   metadata:
     name: orbital-link-monte-carlo-v4
     namespace: sim-analytics-prod
   spec:
     model:
       image: registry.shincore.internal/sim-models/rf-propagation:4.2.1
       timestepSeconds: 0.05
       durationSeconds: 3600
     execution:
       totalTrials: 500
       parallelism: 50
       baseSeed: 42000
       activeDeadlineSeconds: 7200
     resources:
       requests:
         cpu: "2"
         memory: "4Gi"
       limits:
         cpu: "4"
         memory: "8Gi"
     output:
       format: parquet
       bucketUri: s3://shincore-sim-artifacts/orbital-link-v4/
       compressCodec: zstd
   ```

3. Validate the manifest schema locally before submitting to the cluster:

   ```bash
   shincore-cli sim validate --file scenario-batch.yaml
   ```

   Confirm the CLI reports `✓ Schema valid: 500 trials across 50 parallel workers`.

---

## 4. Launch and Monitor the Distributed Batch

1. Submit the validated manifest to the simulation orchestrator:

   ```bash
   shincore-cli sim submit --file scenario-batch.yaml
   ```

2. Monitor real-time trial completion, worker pod throughput, and queue depth:

   ```bash
   shincore-cli sim status orbital-link-monte-carlo-v4 --watch
   ```

   Expected progress output:

   ```text
   BATCH: orbital-link-monte-carlo-v4   STATE: Running   ELAPSED: 04m18s
   TRIALS: 320 / 500 Completed (64.0%) | Active Workers: 50 | Failed: 0
   ```

3. *(Optional)* Scale worker concurrency mid-run if cluster headroom permits:

   ```bash
   shincore-cli sim scale orbital-link-monte-carlo-v4 --parallelism 80
   ```

---

## 5. Verification: Inspect Partitioned Telemetry Artifacts

Once all **500** trials reach `Succeeded` status, verify that the aggregated Parquet partitions and run manifest are written to object storage:

1. Generate the consolidated summary index and verify artifact checksums:

   ```bash
   shincore-cli sim export-index \
     --batch orbital-link-monte-carlo-v4 \
     --verify-checksums
   ```

   Expected output:

   ```text
   ✓ Verified 500 / 500 Parquet partitions (SHA-256 checksums matched)
   ✓ Wrote summary manifest: s3://shincore-sim-artifacts/orbital-link-v4/_manifest.json
   ```

2. Load the output dataset directly inside **ShinCore JupyterHub** (`/home/jovyan/shared-data/sim-artifacts/orbital-link-v4/`) to run statistical aggregation and confidence-interval plots.

---

## 6. Troubleshooting Simulation Batch Failures

| Failure Mode | Diagnostic Command | Root Cause & Resolution |
| :--- | :--- | :--- |
| **Individual trial exits with code `137`** | `kubectl logs <worker-pod> -n sim-analytics-prod --previous` | Worker container exceeded its `8Gi` memory limit during high-resolution state logging. Increase `timestepSeconds` or raise `resources.limits.memory` to `16Gi`. |
| **Non-deterministic metric drift across reruns** | `shincore-cli sim diff-manifest <run-a> <run-b>` | Model image used `:latest` tag instead of an immutable version (`4.2.1`), or `baseSeed` was omitted. Pin exact container digests and explicit integer seeds. |
| **Artifact upload fails with `403 AccessDenied`** | `kubectl describe sa sim-worker-sa -n sim-analytics-prod` | Namespace service account lacks IAM write policy for the target `bucketUri`. Verify `output.bucketUri` matches your team's provisioned prefix (`s3://shincore-sim-artifacts/`). |
