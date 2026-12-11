<!-- vale off -->
---
id: jupyterhub-ai-workspace-runbook
title: Provisioning & Troubleshooting Multi-Tenant JupyterHub AI Workspaces
sidebar_label: Admin Provisioning Runbook
sidebar_position: 2
description: Operational runbook for provisioning multi-tenant JupyterHub workspaces on Kubernetes, configuring GPU resource quotas, and resolving pod startup failures.
doc_type: runbook
system_scope: ai-infrastructure
status: approved
last_reviewed: 2026-12-11
---
<!-- vale on -->

| Runbook Metadata | Details |
| :--- | :--- |
| **Document ID** | `SOP-INFRA-AI-004` |
| **Target Platform** | ShinCore Kubernetes Analytics Cluster (`k8s-ml-prod-01`) |
| **Owner** | Platform & Data Science Infrastructure Team |
| **Required Access** | `cluster-admin` or `ml-platform-ops` RBAC role |
| **Last Reviewed** | December 11, 2026 |

ShinCore Technologies hosts multi-tenant **JupyterHub** and **JupyterLab** environments on Kubernetes so data scientists and machine learning engineers can train models, run vector embeddings, and analyze telemetry inside isolated containers. This runbook defines standard procedures for onboarding workspace profiles, enforcing GPU and Persistent Volume Claim (PVC) quotas, and troubleshooting single-user pod failures.

---

## 1. Multi-Tenant Workspace Architecture

```mermaid
flowchart LR
    USER["Data Scientist<br/>(Browser / SSO)"] --> PROXY["Configurable HTTP Proxy<br/>(TLS 1.3 Ingress)"]
    PROXY --> HUB["JupyterHub Core Pod<br/>(KubeSpawner)"]
    HUB -->|Provisions Pod| WORKSPACE["Single-User JupyterLab Pod<br/>(CPU / GPU Profile)"]
    WORKSPACE -->|Mounts| PVC["Dedicated User PVC<br/>(/home/jovyan/work)"]
    WORKSPACE -->|Reads| S3["Shared Feature Store<br/>(Read-Only Object Bucket)"]
```

Each authenticated user receives an isolated Kubernetes pod spawned in the `jupyter-workspaces` namespace, paired with a persistent storage volume (`ReadWriteOnce`) and role-scoped access to shared datasets.

---

## 2. Prerequisites

Before modifying workspace profiles or diagnosing cluster pods, confirm that:

1. You have signed in to `bastion.shincore.internal` using phishing-resistant **MFA**.
2. Your local `kubectl` and `helm` CLI context points to `k8s-ml-prod-01`:

   ```bash
   kubectl config use-context k8s-ml-prod-01
   kubectl get pods -n jupyter-workspaces
   ```

3. You hold write permissions to the `shincore-ml-platform` GitOps repository.

---

## 3. Procedure: Provision a New GPU Workspace Profile

Follow these steps to add or update a compute profile in the JupyterHub Helm configuration (`values-prod.yaml`) so users can select GPU-backed containers at login.

:::warning Enforce Memory and GPU Limits on Every Profile
Always define explicit `mem_limit` and `https://nvidia.com` resource limits in `profileList`. Unbounded JupyterLab containers can exhaust node memory and trigger kernel out-of-memory (`OOMKilled`) evictions across neighboring tenant workspaces.
:::

1. Open `charts/jupyterhub/values-prod.yaml` in your local Git branch and locate the `singleuser.profileList` block.
2. Add the GPU profile definition with explicit CPU, memory, and storage bounds:

   ```yaml
   singleuser:
     storage:
       capacity: 50Gi
       dynamic:
         storageClass: gp3-encrypted
     profileList:
       - display_name: "Standard Data Science (4 vCPU, 16 GB RAM)"
         description: "Python 3.11, pandas, scikit-learn, and PyTorch CPU runtime."
         default: true
         kubespawner_override:
           cpu_limit: 4
           mem_limit: "16G"
       - display_name: "AI & Embedding Compute (8 vCPU, 32 GB RAM, 1x NVIDIA T4)"
         description: "CUDA 12.4 runtime for transformer fine-tuning and vector indexing."
         kubespawner_override:
           cpu_limit: 8
           mem_limit: "32G"
           extra_resource_limits:
             https://nvidia.com: "1"
   ```

3. Validate the rendered Helm manifest before committing changes:

   ```bash
   helm template jupyterhub charts/jupyterhub -f charts/jupyterhub/values-prod.yaml > /dev/null
   ```

4. Open a pull request against `main` in GitLab. After CI checks pass and a platform peer approves the merge request, ArgoCD reconciles the updated `hub` deployment within **3 minutes**.

---

## 4. Verification: Confirm Profile Availability & Pod Health

After ArgoCD syncs the updated Helm release, verify that the JupyterHub controller restarts cleanly and spawns healthy workspace pods:

1. Confirm the `hub` and `proxy` pods report `Running` status with zero restarts:

   ```bash
   kubectl get pods -n jupyter-workspaces -l component=hub
   ```

   Expected output:

   ```text
   NAME                   READY   STATUS    RESTARTS   AGE
   hub-6d9f8c7b4d-x92kp   1/1     Running   0          2m14s
   ```

2. Sign in to `https://shincore.internal` using a test analyst account, select **AI & Embedding Compute (8 vCPU, 32 GB RAM, 1x NVIDIA T4)**, and run `nvidia-smi` inside a JupyterLab terminal to verify GPU allocation.

---

## 5. Troubleshooting Common Workspace Failures

Use the following diagnostic procedures when a user reports that their JupyterLab server hangs during startup or disconnects unexpectedly.

### 5.1 Resolve `Pending` Pods Caused by GPU Node Exhaustion

If a user pod remains in `Pending` state for more than **90 seconds**, inspect the pod scheduler events:

```bash
kubectl describe pod jupyter-<username> -n jupyter-workspaces | grep -A 8 "Events:"
```

* **Symptom:** `0/6 nodes are available: 6 Insufficient https://nvidia.com.`
* **Resolution:** Confirm that the Kubernetes Cluster Autoscaler is scaling the `gpu-worker-pool` node group (`kubectl get nodes -l workload=gpu`). If all GPU nodes are occupied by idle sessions, verify that the `cull` idle-timeout service in `values-prod.yaml` is active (`timeout: 3600` seconds) so inactive kernels release GPU allocations automatically.

### 5.2 Resolve `CrashLoopBackOff` Caused by Corrupt Conda Environments

If a user installs conflicting packages into their persistent `/home/jovyan` Conda prefix, the single-user container can fail its startup health check.

1. Inspect the terminated container logs to confirm a Python or library import error:

   ```bash
   kubectl logs jupyter-<username> -n jupyter-workspaces --previous --tail=40
   ```

2. Spawn a temporary recovery pod or instruct the user to select **Safe Mode (Clean Environment)** on the JupyterHub spawn page, which mounts their PVC at `/home/jovyan/work-recovery` without executing broken `.bashrc` or custom Conda hooks.
3. Move the conflicting environment directory aside so the standard image kernel boots cleanly:

   ```bash
   mv /home/jovyan/work-recovery/.conda /home/jovyan/work-recovery/.conda.bak
   ```

### 5.3 Resolve `Multi-Attach Error` on User Persistent Volumes

When a user forces a server restart while a previous pod is still terminating, Kubernetes may block the new pod from mounting the user's `ReadWriteOnce` EBS volume.

1. Check for terminating pods holding the PVC lock:

   ```bash
   kubectl get pods -n jupyter-workspaces | grep <username>
   ```

2. Force-delete only the stuck `Terminating` pod (never delete the user's `claim-<username>` PVC):

   ```bash
   kubectl delete pod jupyter-<username> -n jupyter-workspaces --grace-period=0 --force
   ```

3. Instruct the user to select **Start My Server** in JupyterHub; the new pod attaches the volume cleanly within **15 seconds**.
