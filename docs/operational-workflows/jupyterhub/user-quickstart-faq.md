---
id: user-quickstart-faq
title: Getting Started with ShinCore JupyterHub & Compute Workspaces
sidebar_label: User Quickstart & FAQ
sidebar_position: 1
description: User onboarding guide and FAQ for launching JupyterLab compute workspaces, installing persistent Python packages, and accessing shared datasets.
doc_type: how-to-guide
system_scope: ai-infrastructure
status: approved
last_reviewed: 2026-12-11
---

# Getting Started with ShinCore JupyterHub & Compute Workspaces

| Guide Metadata | Details |
| :--- | :--- |
| **Document ID** | `QSG-INFRA-AI-001` |
| **Portal URL** | `https://jupyterhub.shincore.internal` |
| **Audience** | Data Scientists, ML Engineers, Research Analysts |
| **Estimated Time** | 5 minutes |
| **Last Reviewed** | December 11, 2026 |

**ShinCore JupyterHub** provides on-demand, containerized **JupyterLab** workspaces backed by Kubernetes compute nodes and persistent storage. This guide walks you through launching your first workspace, persisting Python packages across server restarts, and answering common usage questions.

---

## 1. Launch Your First JupyterLab Workspace

1. Navigate to `https://jupyterhub.shincore.internal` and sign in using your **ShinCore SSO** credentials and phishing-resistant **MFA** (see [Enterprise Password & Cryptographic Key Management Policy](/docs/security-governance/enterprise-password-key-management-policy#22-multi-factor-authentication-mfa)).
2. On the **Server Options** screen, select the compute profile that matches your workload:
   * **Standard Data Science (`4 vCPU`, `16 GB RAM`):** Recommended for exploratory data analysis, SQL/Parquet queries, and CPU-based scikit-learn models. Starts in under **15 seconds**.
   * **AI & Embedding Compute (`8 vCPU`, `32 GB RAM`, `1x NVIDIA T4`):** Recommended for transformer fine-tuning, vector embedding generation, and PyTorch GPU workloads. May take up to **3 minutes** if the cluster scales a new GPU node.

   ![Profile picker showing CPU and GPU cards](/img/jupyterhub/server-options.jpg)

3. Select **Start** to provision your workspace. Once JupyterLab loads, open a **Terminal** or **Python 3 (ipykernel)** notebook from the Launcher tab.

   ![Workspace Launcher showing notebook and shell tiles](/img/jupyterhub/launcher-view.jpg)

---

## 2. Store Files and Custom Packages Safely

Your workspace mounts a dedicated **50 GiB** Persistent Volume Claim (PVC) at `/home/jovyan`, which survives server stops and container image updates.

:::caution Save All Notebooks Inside `/home/jovyan/work`
Files written outside `/home/jovyan` (such as `/tmp` or system `/opt` directories) reside on the ephemeral container filesystem and are permanently erased whenever your server stops or restarts.
:::

![JupyterLab workspace storage boundaries comparing the persistent 50 GiB PVC at /home/jovyan, read-only /home/jovyan/shared-data, and ephemeral /tmp and /opt paths](/img/jupyterhub/workspace-storage-boundaries.jpg)

### Install Persistent Python Packages

Packages installed with standard `pip install` into the system environment reset when your workspace restarts. To persist custom libraries across sessions, create a dedicated Conda environment inside `/home/jovyan`:

```bash
conda create --prefix /home/jovyan/.conda/envs/nlp-project python=3.11 ipykernel -y
/home/jovyan/.conda/envs/nlp-project/bin/python -m ipykernel install --user --name nlp-project --display-name "Python (nlp-project)"
```

![JupyterLab Launcher Notebook section showing the highlighted Python (nlp-project) custom Conda kernel tile alongside Python 3 (ipykernel) and Bash](/img/jupyterhub/custom-conda-kernel.jpg)

Refresh your browser tab—**Python (nlp-project)** now appears as a selectable kernel in the JupyterLab Launcher.

---

## 3. Connect to Shared Datasets and Git Repositories

* **Shared Read-Only Data:** Query shared Parquet tables and reference datasets directly from `/home/jovyan/shared-data` (mounted read-only from the central feature store).
* **Version Control:** Clone project repositories into `/home/jovyan/work/` using SSH keys or scoped GitLab personal access tokens:

  ```bash
  cd /home/jovyan/work
  git clone https://gitlab.shincore.internal/ml-research/rag-evaluation.git
  ```

### Run Parameterized Notebooks via CLI (`papermill`)
To execute a reproducible experiment or batch evaluation notebook headlessly inside your workspace terminal:

```bash
papermill /home/jovyan/work/eval_rag.ipynb /home/jovyan/work/output/eval_run_01.ipynb \
  -p top_k 5 \
  -p embedding_model "bge-large-en-v1.5"
```

---



## 4. Frequently Asked Questions (FAQ)

### How long does my workspace stay running when I close my browser?
Your JupyterLab server continues running background training jobs and notebook cells even after you close your browser tab. To conserve cluster GPU and memory capacity, an automated idle-culler stops workspaces after **60 minutes** of zero kernel activity and zero open browser connections.

### Will stopping my server delete my notebooks or data?
No. Selecting **File -> Hub Control Panel -> Stop My Server** terminates only the compute container while preserving your `/home/jovyan` persistent volume intact. When you start your server again, all files and custom Conda environments inside `/home/jovyan` remain available.

![ShinCore JupyterHub Control Panel highlighting the Stop My Server button with a numbered coral-red callout and noting that /home/jovyan persists on stop](/img/jupyterhub/hub-control-panel-stop.jpg)

### How do I switch from a CPU profile to a GPU profile?
You cannot resize compute resources on an active pod. Stop your current server from **File -> Hub Control Panel -> Stop My Server**, return to the **Server Options** menu, and start a new workspace using the **AI & Embedding Compute** profile.

### Where can I get help if my workspace fails to start or my kernel crashes?
Review the [Troubleshooting JupyterHub Workspace & Kernel Errors](./troubleshooting-workspaces.md) guide for step-by-step resolutions to `Pending` GPU timeouts, `OOMKilled` kernel restarts, and full storage volumes.

![Quick triage reference card comparing Pending GPU Spawn Timeout, OOMKilled Kernel Restart, and Disk Full PVC Quota Reached with root causes and fixes](/img/jupyterhub/workspace-error-triage.jpg)
