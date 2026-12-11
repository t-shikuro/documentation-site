<!-- vale off -->
---
id: troubleshooting-jupyterhub-workspaces
title: Troubleshooting JupyterHub Workspace & Kernel Errors
sidebar_label: Troubleshooting Workspaces
sidebar_position: 3
description: Symptom-based troubleshooting guide for resolving JupyterHub server startup timeouts, `OOMKilled` kernels, Conda environment conflicts, and full storage volumes.
doc_type: troubleshooting
system_scope: ai-infrastructure
status: approved
last_reviewed: 2026-12-11
---
<!-- vale on -->

| Guide Metadata | Details |
| :--- | :--- |
| **Document ID** | `TSG-INFRA-AI-005` |
| **Target Platform** | ShinCore Kubernetes Analytics Cluster (`k8s-ml-prod-01`) |
| **Audience** | Data Scientists, ML Engineers, Platform Support |
| **Last Reviewed** | December 11, 2026 |

Use this guide to diagnose and resolve common workspace startup, kernel crash, GPU detection, and persistent storage issues in **ShinCore JupyterHub** (`https://shincore.internal`).

---

## Quick Symptom Lookup

| Error Message or Symptom | Likely Cause | Jump to Resolution |
| :--- | :--- | :--- |
| `Spawn failed: Timeout waiting for server` | GPU node pool scaling delay or cluster quota exhaustion. | [Server Startup Timeout](#1-server-startup-timeout-pending-pod) |
| `The kernel appears to have died. It will restart automatically.` | Python process exceeded container `mem_limit` (`OOMKilled`). | [Kernel Memory Exhaustion](#2-kernel-died-unexpectedly-oomkilled) |
| `RuntimeError: Found no NVIDIA driver on your system` | Workspace spawned using a CPU-only profile instead of a GPU profile. | [GPU Not Detected](#3-gpu-not-detected-inside-jupyterlab) |
| `OSError: [Errno 28] No space left on device` | User Persistent Volume Claim (`50Gi`) reached capacity. | [Full Persistent Volume](#4-no-space-left-on-device-pvc-full) |
| `500: Internal Server Error` immediately after login | Corrupt `.bashrc` or custom Conda environment hook in `/home/jovyan`. | [Corrupt Conda Environment](#5-500-internal-server-error-after-login) |

---

## 1. Server Startup Timeout (`Pending` Pod)

### Symptom
The JupyterHub progress bar stalls at *"Server requested"* and fails after **120 seconds** with `Spawn failed: Timeout`.

### Root Cause
All nodes in the `gpu-worker-pool` are currently allocated to active workspaces, and the Kubernetes Cluster Autoscaler requires 2–3 minutes to provision a new GPU instance.

### Resolution
1. Wait **3 minutes** for the autoscaler to register a new GPU node, then select **Start My Server** again.
2. If you do not require CUDA acceleration for your current task, select **Standard Data Science (4 vCPU, 16 GB RAM)** on the spawn options page—CPU workspaces schedule immediately across general compute nodes.
3. *(Platform Admins)* Verify autoscaler node provisioning events:

   ```bash
   kubectl get events -n jupyter-workspaces --sort-by='.lastTimestamp' | tail -n 15
   ```

---

## 2. Kernel Died Unexpectedly (`OOMKilled`)

### Symptom
JupyterLab displays a pop-up banner stating *"The kernel appears to have died. It will restart automatically"* while loading large Parquet files, pandas DataFrames, or transformer weights.

### Root Cause
The Linux kernel terminated the Python process because total container memory usage exceeded the profile's `mem_limit` (`16G` on standard profiles, `32G` on GPU profiles).

### Resolution
1. Stop your current server from **File -> Hub Control Panel -> Stop My Server**.
2. Relaunch your workspace using a higher-memory profile (such as **AI & Embedding Compute — 32 GB RAM**).
3. Optimize memory usage in your notebook before reloading datasets:
   * Load specific columns instead of full tables (`pd.read_parquet("dataset.parquet", columns=["id", "embedding"])`).
   * Delete intermediate DataFrames (`del df_raw`) and trigger garbage collection (`import gc; gc.collect()`).

---

## 3. GPU Not Detected Inside JupyterLab

### Symptom
Running `torch.cuda.is_available()` returns `False`, or `nvidia-smi` fails with `NVIDIA-SMI has failed because it couldn't communicate with the NVIDIA driver`.

### Root Cause
The workspace was started with the default CPU profile, which does not attach an `https://nvidia.com` device resource.

### Resolution
1. Open a JupyterLab terminal and verify whether a GPU device is attached to your pod:

   ```bash
   nvidia-smi
   ```

2. If the command is not found, select **File -> Hub Control Panel -> Stop My Server**.
3. Select **Start My Server** and choose **AI & Embedding Compute (8 vCPU, 32 GB RAM, 1x NVIDIA T4)** from the server options menu.

---

## 4. `No space left on device` (PVC Full)

### Symptom
Notebook saves, `pip install` commands, or model checkpoints fail with `OSError: [Errno 28] No space left on device`.

### Root Cause
Your dedicated Persistent Volume Claim (`/home/jovyan`) has reached its **50 GiB** quota, typically due to cached Hugging Face models or uncompressed datasets.

### Resolution
1. Open a JupyterLab terminal and identify the largest directories in your home volume:

   ```bash
   du -h --max-depth=2 /home/jovyan | sort -hr | head -n 10
   ```

2. Clear unused pip and Hugging Face cache files:

   ```bash
   rm -rf ~/.cache/pip/* ~/.cache/huggingface/hub/*
   ```

3. Move large static datasets (`> 5 GB`) to the shared read-only object store rather than storing copies inside `/home/jovyan/work`.

---

## 5. `500: Internal Server Error` After Login

### Symptom
JupyterHub authenticates your **SSO** session successfully, then redirects to `500: Internal Server Error`.

### Root Cause
A custom package installation or modified `~/.bashrc` file inside your persistent volume broke the `jupyterhub-singleuser` startup script.

### Resolution
1. Navigate to `https://shincore.internal` and select **Stop My Server**.
2. Select **Start My Server**, choose **Safe Mode (Clean Environment)**, and start the workspace. Safe Mode mounts your persistent volume at `/home/jovyan/work-recovery` without executing user startup scripts.
3. Open a terminal and rename your custom Conda directory so the default system kernel loads cleanly:

   ```bash
   mv /home/jovyan/work-recovery/.conda /home/jovyan/work-recovery/.conda.bak
   ```

4. Restart your workspace using your normal compute profile.
