---
id: python-parquet-analytics-guide
title: Analyzing Simulation & Telemetry Parquet Datasets in Python
sidebar_label: Python Parquet Analytics
sidebar_position: 2
description: Practical Python data science guide for querying partitioned Parquet datasets, preventing out-of-memory errors, and visualizing simulation metrics in ShinCore JupyterHub.
doc_type: how-to-guide
system_scope: ai-infrastructure
status: approved
last_reviewed: 2026-12-13
---

# Analyzing Simulation & Telemetry Parquet Datasets in Python

| Guide Metadata | Details |
| :--- | :--- |
| **Document ID** | `GUIDE-DS-PY-002` |
| **Target Environment** | ShinCore JupyterHub (`Python 3.11`, `pandas`, `pyarrow`, `duckdb`) |
| **Audience** | Data Scientists, Simulation Analysts, ML Engineers |
| **Estimated Time** | 15 minutes |
| **Last Reviewed** | December 13, 2026 |

Distributed **ShinCore Simulation** batches and telemetry collectors write partitioned **Apache Parquet** datasets to `/home/jovyan/shared-data/`. This guide shows you how to query multi-gigabyte Parquet partitions efficiently in Python, prevent kernel memory exhaustion (`OOMKilled`), and export summary statistics.

---

## 1. Prerequisites

Before running the examples below, confirm that:

1. You have launched a **Standard Data Science (`16 GB RAM`)** or **AI & Embedding Compute (`32 GB RAM`)** workspace in [ShinCore JupyterHub](./user-quickstart-faq.md).
2. Your Conda environment includes `pandas`, `pyarrow`, `duckdb`, and `matplotlib`:

   ```bash
   conda install -n nlp-project pandas pyarrow duckdb matplotlib -y
   ```

3. Your target simulation batch directory is mounted read-only at `/home/jovyan/shared-data/sim-artifacts/orbital-link-monte-carlo-v4/`.

---

## 2. Inspect Schema & Partition Metadata Without Loading Data

Loading an entire multi-trial Parquet dataset into RAM at once can exceed container memory limits. Inspect column schemas and row counts from file metadata first using `pyarrow.parquet`.

```python
import pyarrow.parquet as pq

dataset_path = "/home/jovyan/shared-data/sim-artifacts/orbital-link-monte-carlo-v4/"
dataset = pq.ParquetDataset(dataset_path)

print("Schema:")
print(dataset.schema)
print(f"Total partition files: {len(dataset.fragments)}")
```

---

## 3. Query Partitioned Datasets Out-of-Core with DuckDB

![Out-of-core Parquet analytics comparison contrasting a naive full RAM load against bounded `DuckDB` and `PyArrow` scanning over `/home/jovyan/shared-data`](/img/jupyterhub/parquet-duckdb-memory.jpg)

Use **DuckDB** to push column projections and `WHERE` filters down to the Parquet reader—processing millions of rows in seconds while keeping memory usage under `500 MB`.

```python
import duckdb

query = """
SELECT
    trial_id,
    COUNT(*) AS sample_count,
    AVG(snr_db) AS mean_snr_db,
    PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY latency_ms) AS p95_latency_ms
FROM read_parquet('/home/jovyan/shared-data/sim-artifacts/orbital-link-monte-carlo-v4/*.parquet')
WHERE link_state = 'ACTIVE'
GROUP BY trial_id
ORDER BY p95_latency_ms DESC
LIMIT 20;
"""

summary_df = duckdb.sql(query).df()
display(summary_df.head(10))
```

:::tip Avoid Full-Table `pd.read_parquet()` Calls on Large Batches
Always pass explicit `columns=[...]` and `filters=[...]` arguments when using `pandas.read_parquet()`, or aggregate first in DuckDB before converting to a pandas DataFrame. For memory recovery steps, see [Troubleshooting JupyterHub Workspace & Kernel Errors](./troubleshooting-workspaces.md#2-kernel-died-unexpectedly-oomkilled).
:::

---

## 4. Compute Confidence Intervals & Export Plots

Once aggregated into `summary_df`, compute cross-trial confidence intervals and save high-resolution artifacts inside `/home/jovyan/work/` so they persist across server restarts.

```python
import numpy as np
import matplotlib.pyplot as plt

mean_val = summary_df["mean_snr_db"].mean()
std_err = summary_df["mean_snr_db"].sem()
ci_95 = 1.96 * std_err

print(f"Ensemble Mean SNR: {mean_val:.2f} dB (±{ci_95:.2f} dB, 95% CI)")

fig, ax = plt.subplots(figsize=(8, 4))
ax.hist(summary_df["p95_latency_ms"], bins=20, edgecolor="black")
ax.set_title("Distribution of P95 Link Latency Across Monte Carlo Trials")
ax.set_xlabel("P95 Latency (ms)")
ax.set_ylabel("Trial Count")
fig.tight_layout()
fig.savefig("/home/jovyan/work/p95_latency_distribution.png", dpi=150)
```

![Histogram of P95 link latency in milliseconds across Monte Carlo trials saved to `/home/jovyan/work/p95_latency_distribution.png`](/img/jupyterhub/p95-latency-distribution.jpg)

---

## 5. Next Steps

* **Automate Reproducible Notebook Runs:** Parameterize and execute this analysis headlessly using `papermill` (see [User Quickstart & FAQ](./user-quickstart-faq.md#run-parameterized-notebooks-via-cli-papermill)).
* **Build GPU Embedding Pipelines:** Continue to [Building a RAG Vector Embedding Pipeline in Python](./rag-embedding-pipeline-tutorial.md) to index ShinCore's `llms-full.txt` corpus.
