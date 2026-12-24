---
id: rag-embedding-pipeline-tutorial
title: Building a RAG Vector Embedding Pipeline in Python
sidebar_label: RAG Embedding Pipeline
sidebar_position: 4
description: Hands-on Python data science tutorial for chunking llms-full.txt, generating GPU-accelerated vector embeddings, and benchmarking semantic retrieval in JupyterHub.
doc_type: how-to-guide
system_scope: ai-infrastructure
status: approved
last_reviewed: 2026-12-13
---

# Building a RAG Vector Embedding Pipeline in Python

| Guide Metadata | Details |
| :--- | :--- |
| **Document ID** | `GUIDE-DS-AI-004` |
| **Target Environment** | ShinCore JupyterHub (`AI & Embedding Compute` — `1x NVIDIA T4 GPU`) |
| **Audience** | AI/ML Engineers, Data Scientists, Search Relevance Engineers |
| **Estimated Time** | 20 minutes |
| **Last Reviewed** | December 13, 2026 |

ShinCore publishes a clean, Markdown-formatted corpus (`/llms-full.txt`) at build time so internal AI systems can ground answers in verified documentation. This tutorial walks you through parsing semantic chunks from `llms-full.txt`, generating dense vector embeddings on a JupyterHub GPU node, and running cosine-similarity retrieval queries in Python.

---

## 1. Prerequisites

1. Launch an **AI & Embedding Compute (`8 vCPU, 32 GB RAM, 1x NVIDIA T4`)** workspace in [ShinCore JupyterHub](./user-quickstart-faq.md).
2. Confirm CUDA GPU availability in your workspace terminal:

   ```bash
   nvidia-smi
   ```

3. Install the embedding and vector search dependencies in your persistent Conda environment:

   ```bash
   pip install sentence-transformers faiss-cpu numpy
   ```

---

## 2. Parse Semantic Chunks from `llms-full.txt`

Because ShinCore enforces structured `H2` section boundaries and YAML metadata headers (see [AI & RAG Content Architecture](/docs/security-governance/structuring-docs-for-rag-ai-retrieval)), you can split `llms-full.txt` along document delimiters without losing source provenance.

![Four-stage retrieval pipeline moving from `/llms-full.txt` H2 section chunks to L2-normalized `BAAI/bge-small-en-v1.5` 384-d embeddings](/img/jupyterhub/faiss-retrieval-pipeline.jpg)

```python
import re
from pathlib import Path

corpus_text = Path("/home/jovyan/shared-data/corpora/llms-full.txt").read_text(encoding="utf-8")

# Split corpus by top-level document banners
raw_docs = [doc.strip() for doc in corpus_text.split("\n---\n# ") if doc.strip()]

chunks = []
for doc in raw_docs:
    lines = doc.splitlines()
    title = lines[0].lstrip("# ").strip()
    source_line = next((l for l in lines if l.startswith("Source:")), "Source: unknown")
    source_url = source_line.replace("Source:", "").strip()

    # Split each document by H2 sections to preserve semantic context
    sections = re.split(r"\n(?=## )", doc)
    for sec in sections:
        clean_sec = sec.strip()
        if len(clean_sec) >= 120:
            chunks.append({
                "title": title,
                "source_url": source_url,
                "text": clean_sec[:2000],
            })

print(f"Extracted {len(chunks)} semantic chunks across {len(raw_docs)} documents.")
```

---

## 3. Generate Normalized Vector Embeddings on GPU

Encode each semantic chunk using `BAAI/bge-small-en-v1.5` with L2 normalization enabled so inner-product search equals cosine similarity.

```python
import numpy as np
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("BAAI/bge-small-en-v1.5", device="cuda")

texts = [c["text"] for c in chunks]
embeddings = model.encode(
    texts,
    batch_size=32,
    normalize_embeddings=True,
    show_progress_bar=True,
)
embeddings = np.asarray(embeddings, dtype="float32")
print(f"Embedding matrix shape: {embeddings.shape}")
```

---

## 4. Index with FAISS & Run Semantic Retrieval Queries

Build an in-memory `IndexFlatIP` index and query top-`k` chunks with source attribution:

```python
import faiss

dim = embeddings.shape[1]
index = faiss.IndexFlatIP(dim)
index.add(embeddings)

def search_docs(query: str, top_k: int = 3):
    q_vec = model.encode([query], normalize_embeddings=True).astype("float32")
    scores, indices = index.search(q_vec, top_k)

    for rank, (score, idx) in enumerate(zip(scores[0], indices[0]), start=1):
        hit = chunks[idx]
        print(f"[{rank}] Score: {score:.3f} | {hit['title']} ({hit['source_url']})")
        print(f"    Preview: {hit['text'][:140].replace(chr(10), ' ')}...\n")

search_docs("How do I quarantine a compromised host via REST API?")
```

---

## 5. Next Steps

* **Inspect Retrieval Architecture Standards:** Review [AI & RAG Content Architecture](/docs/security-governance/structuring-docs-for-rag-ai-retrieval) for metadata filtering and chunk-sizing benchmarks.
* **Automate Evaluation Runs:** Parameterize `top_k` and embedding model benchmarks using `papermill` (see [User Quickstart & FAQ](./user-quickstart-faq.md#run-parameterized-notebooks-via-cli-papermill)).
