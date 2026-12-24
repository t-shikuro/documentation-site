---
id: modeler-onboarding-quickstart
title: "Modeler Onboarding Manual - Getting Started with ShinCore Simulation"
sidebar_label: Modeler Onboarding Manual
sidebar_position: 7
description: User onboarding manual for systems and physics modelers covering local CLI setup, model packaging, scenario execution, and result inspection.
doc_type: how-to-guide
system_scope: modeling-simulation
status: approved
last_reviewed: 2026-12-11
---

# Modeler Onboarding Manual - Getting Started with ShinCore Simulation

| Manual Metadata | Details |
| :--- | :--- |
| **Document ID** | `UM-MS-SIM-001` |
| **Target Platform** | ShinCore Simulation & Analytics Workbench (`v4.2`) |
| **Audience** | Systems Modelers, Simulation Engineers, Operations Analysts |
| **Estimated Time** | 15 minutes |
| **Last Reviewed** | December 11, 2026 |

Welcome to the **ShinCore Simulation & Analytics Workbench**. This onboarding manual helps new modelers configure their local workstation, package a simulation model, run a baseline scenario, and inspect output telemetry using simple CLI commands.

---

## 1. Platform Concepts for Modelers

Before running your first scenario, review how the four core simulation building blocks fit together:

* **Model Container (`image`):** A version-pinned Docker container holding your compiled physics, kinematic, or discrete-event simulation binary and deterministic runtime libraries.
* **Scenario Manifest (`scenario.yaml`):** A declarative YAML configuration file defining initial boundary conditions, timestep resolution, random seed values, and compute limits.
* **Simulation Batch (`SimulationBatch`):** A managed execution run that fans out multiple random-seed trials in parallel across Kubernetes compute nodes.
* **Telemetry Output (`Parquet`):** Columnar output datasets streamed automatically to object storage and mounted read-only inside **ShinCore JupyterHub** for post-run analysis.

---

## 2. Workstation Setup

Before scaffolding a model or deploying workloads to Kubernetes, configure your local container/cluster toolchain and authenticate `shincore-cli`.

### Install Core CLI Dependencies

1. Install [Docker Desktop](https://docker.com) (`v24+`), [kubectl](https://kubernetes.io) (`v1.29+`), [Helm](https://helm.sh) (`v3.14+`), and **Python** (`v3.11+`) on your workstation.
2. Install the **ShinCore CLI** (`shincore-cli` `v2.4+`) from the internal package index:

   ```bash
   pip install --index-url https://pypi.shincore.internal/simple shincore-cli
   ```

3. Verify your local toolchain versions:

   ```bash
   docker --version && kubectl version --client && helm version --short && shincore-cli --version
   ```

### Authenticate via GitLab SSO and MFA

1. Run `shincore-cli auth login --sso` to launch the browser-based OAuth 2.0 / OIDC login flow and complete authentication using a phishing-resistant hardware FIDO2 key (see [Password and Cryptographic Key Policies](/docs/security-governance/enterprise-password-key-management-policy#22-multi-factor-authentication-mfa)):

   ```bash
   shincore-cli auth login --sso
   ```

2. Verify your active session token, RBAC permissions, and default simulation workspace:

   ```bash
   shincore-cli sim whoami
   ```

   Expected output:

   ```text
   User:      alex.rivera@shincore.internal
   Namespace: sim-analytics-prod
   Quota:     128 vCPU | 512 GiB RAM | Artifact Bucket: s3://shincore-sim-artifacts/
   ```

---

## 3. Scaffold and Test a Baseline Model Locally

Use the CLI starter template to generate a working model project and execute a single-trial smoke test on your laptop before submitting large batches to the cluster.

1. Initialize a new model workspace from the standard Python/C++ starter template:

   ```bash
   shincore-cli sim init --name sensor-coverage-model --template discrete-event-py
   cd sensor-coverage-model
   ```

   The generator creates the following project structure:

   ```text
   sensor-coverage-model/
   ├── Dockerfile             # Reproducible runtime container definition
   ├── scenario-local.yaml    # Single-trial local smoke-test configuration
   ├── scenario-batch.yaml    # Multi-trial cluster execution manifest
   └── model/
       ├── entrypoint.py      # Reads scenario inputs and writes Parquet telemetry
       └── physics.py         # Core state-transition equations
   ```

2. Run a local single-seed validation test inside Docker:

   ```bash
   shincore-cli sim run-local --manifest scenario-local.yaml
   ```

   Confirm the terminal outputs `✓ Trial 0 completed in 3.4s -> ./output/trial_0000.parquet`.

   ![Dark-slate terminal session showing `shincore-cli` workspace quota verification, local single-seed smoke test output, and explicit `1.0.0` semantic version tag publishing](/img/how-to-guides/modeler-cli-smoke-test.jpg)

---

## 4. Publish Your Model Image and Run a Cluster Batch

Once your local smoke test passes, publish an immutable version tag and submit a multi-trial Monte Carlo batch to the cluster.

:::caution Always Use Explicit Semantic Version Tags
Never tag production or shared simulation runs with `:latest`. Explicit version tags (`1.0.0`) guarantee that every scenario manifest reproduces identical numerical results during peer audits.
:::

1. Build and push your versioned model container to the ShinCore registry:

   ```bash
   shincore-cli sim publish --tag 1.0.0
   ```

2. Open `scenario-batch.yaml` and verify the trial count and seed range:

   ```yaml
   apiVersion: sim.shincore.internal/v1alpha1
   kind: SimulationBatch
   metadata:
     name: sensor-coverage-baseline-v1
     namespace: sim-analytics-prod
   spec:
     model:
       image: registry.shincore.internal/sim-models/sensor-coverage-model:1.0.0
       timestepSeconds: 0.1
       durationSeconds: 1800
     execution:
       totalTrials: 100
       parallelism: 20
       baseSeed: 10000
       activeDeadlineSeconds: 3600
     output:
       format: parquet
       bucketUri: s3://shincore-sim-artifacts/sensor-coverage-baseline-v1/
   ```

3. Validate and submit the batch to the cluster:

   ```bash
   shincore-cli sim validate --file scenario-batch.yaml
   shincore-cli sim submit --file scenario-batch.yaml
   ```

---

## 5. Essential Daily Commands for Modelers

Keep this quick-reference table handy for day-to-day simulation workflows:

| Task | Command | Description |
| :--- | :--- | :--- |
| **Validate manifest syntax** | `shincore-cli sim validate --file scenario-batch.yaml` | Checks YAML schema, image tag availability, and quota limits before submission. |
| **Monitor active batch** | `shincore-cli sim status <batch-name> --watch` | Streams live trial completion counts, active workers, and failure alerts. |
| **Inspect trial logs** | `shincore-cli sim logs <batch-name> --trial 0` | Prints standard output and solver warnings for a specific random-seed trial. |
| **Cancel a running batch** | `shincore-cli sim cancel <batch-name>` | Terminates remaining worker pods cleanly while preserving completed trial outputs. |
| **Download results locally** | `shincore-cli sim fetch <batch-name> --out ./results/` | Downloads partitioned Parquet files and `_manifest.json` to your workstation. |

---

## 6. Next Steps

* **Analyze Results at Scale:** Open **ShinCore JupyterHub** (`https://jupyterhub.shincore.internal`) and load `/home/jovyan/shared-data/sim-artifacts/sensor-coverage-baseline-v1/` to aggregate Parquet partitions without downloading large files locally.
* **Scale Large Production Runs:** Review [Configuring & Scaling Cloud-Native Modeling & Simulation Workloads](../operational-workflows/cloud-native-simulation-workloads.md) for memory tuning, spot-node tolerations, and object-storage throughput.
