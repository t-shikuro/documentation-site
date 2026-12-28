from pathlib import Path
import re
import json

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "do",
    "for", "from", "how", "i", "in", "is", "it", "of", "on",
    "or", "the", "this", "to", "with", "your",
}

TESTS = [
    (
        "How do I configure Helm values for a rollback image tag?",
        "docs/how-to-guides/kubernetes-microservice-onboarding.md",
    ),
    (
        "What ticket is required before running Nmap discovery?",
        "docs/how-to-guides/running-nmap-network-discovery.md",
    ),
    (
        "How do tag-based ACL rules block traffic in the mesh?",
        "docs/how-to-guides/zero-trust-mesh-access-policies.md",
    ),
    (
        "How do I publish a model image and run a cluster batch?",
        "docs/how-to-guides/modeler-onboarding-quickstart.md",
    ),
    (
        "How do I build a RAG embedding pipeline inside JupyterHub?",
        "docs/operational-workflows/jupyterhub/rag-embedding-pipeline-tutorial.md",
    ),
    (
        "How do I revoke a leaked threat telemetry bearer token?",
        "docs/reference/shincore-rest-api-reference.mdx",
    ),
    (
        "What escalation SLA applies during a SEV-1 incident?",
        "docs/operational-workflows/incident-triage-escalation-runbook.md",
    ),
    (
        "Why must 48V DC power be shut off before edge sensor harness work?",
        "docs/operational-workflows/autonomous-sensor-deployment-guide.md",
    ),
    (
        "Which automated quality gates validate pull requests in Docker?",
        "docs/how-to-guides/getting-started-docs-as-code-docker.md",
    ),
    (
        "How do Asana intake forms connect to sections, fields, and rules?",
        "docs/operational-workflows/asana-workflows/basics.mdx",
    ),
]

def parse_doc(path):
    text = Path(path).read_text(encoding="utf-8")
    if not text.startswith("---"):
        return {}, []
    _, frontmatter_text, body_text = text.split("---", 2)
    meta = {}
    for line in frontmatter_text.splitlines():
        if ":" in line:
            key, value = line.split(":", 1)
            meta[key.strip()] = value.strip().strip('"')
    chunks, heading, buf = [], meta.get("title", "Intro"), []
    for line in body_text.splitlines():
        if line.startswith("## "):
            joined = "\n".join(buf).strip()
            if joined:
                chunks.append((heading, joined))
            heading, buf = line[3:].strip(), []
        else:
            buf.append(line)
    joined = "\n".join(buf).strip()
    if joined:
        chunks.append((heading, joined))
    return meta, chunks


def load_corpus(docs_root="docs"):
    records = []
    for path in sorted(Path(docs_root).rglob("*")):
        if path.suffix not in {".md", ".mdx"}:
            continue
        meta, chunks = parse_doc(path)
        for heading, body in chunks:
            records.append(
                {
                    "path": path.as_posix(),
                    "status": meta.get("status", "unknown"),
                    "system_scope": meta.get("system_scope", "general"),
                    "heading": heading,
                    "body": body,
                }
            )
    return records


def tokenize(text):
    return {
        word
        for word in re.findall(r"[a-z0-9_.-]+", text.lower())
        if word not in STOPWORDS
    }


def search(query, records, top_k=3, allowed_status=None):
    q_words = tokenize(query)
    scored = []
    for row in records:
        if allowed_status and row["status"] != allowed_status:
            continue
        score = (3 * len(q_words & tokenize(row["heading"]))) + len(
            q_words & tokenize(row["body"])
        )
        if score > 0:
            scored.append((score, row))
    scored.sort(key=lambda item: item[0], reverse=True)
    return scored[:top_k]


def score_queries(tests, records, allowed_status="approved"):
    hits = 0
    rr_total = 0.0
    details = []
    for query, expected_path in tests:
        results = search(query, records, top_k=3, allowed_status=allowed_status)
        top_paths = [row["path"] for _, row in results]
        rank = None
        matched_heading = ""
        for idx, (_, row) in enumerate(results, start=1):
            if row["path"] == expected_path:
                rank = idx
                matched_heading = row["heading"]
                break
        if rank is not None:
            hits += 1
            rr_total += 1.0 / rank
        details.append(
            {
                "query": query,
                "expectedPath": expected_path,
                "matchedHeading": matched_heading,
                "rank": rank,
            }
        )
        print(f"rank={rank or 'MISS'} | {query}")
    hit_pct = round((hits / len(tests)) * 100, 1)
    mrr = round(rr_total / len(tests), 3)
    print(f"Hit@3: {hits}/{len(tests)} ({hit_pct}%) | MRR: {mrr}")
    return hit_pct, mrr, details

if __name__ == "__main__":
    corpus = load_corpus()
    print(f"Loaded {len(corpus)} chunks from docs/")
    hit_pct, mrr, details = score_queries(TESTS, corpus, allowed_status="approved")
    report = {
        "chunks": len(corpus),
        "queries": len(TESTS),
        "hitAt3": hit_pct,
        "mrr": mrr,
        "statusFilter": "approved",
        "cases": details,
    }
    Path("static/eval-report.json").write_text(
        json.dumps(report, indent=2) + "\n", encoding="utf-8"
    )
    if hit_pct < 100.0:
        raise SystemExit(f"Retrieval check failed: Hit@3 is {hit_pct}% (expected 100.0%)")
