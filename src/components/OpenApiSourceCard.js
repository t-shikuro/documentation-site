import React, { useState } from 'react';
import Link from '@docusaurus/Link';
import styles from './OpenApiSourceCard.module.css';

const SPEC_CASES = [
  {
    id: 'batch-checkpoint-runbook',
    tab: 'Batch Checkpoint Runbook',
    spec: `POST /v2/sweeps/{run_id}/checkpoints
summary: Register an atomically moved seed checkpoint
requestBody:
  required: true
  schema:
    seed_id: string
    parquet_path: string   # moved from tmp/ after flush
    row_count: integer
responses:
  "201": Checkpoint recorded for summary.parquet merge
  "422": Missing row_count or unverified tmp/ staging path`,
    outputs: {
      reference: {
        label: 'Reference Docs',
        heading: 'POST /v2/sweeps/{run_id}/checkpoints',
        body: 'Records a completed seed partition after atomic move from tmp/ into checkpoints/. Requires seed_id, parquet_path, and PyArrow-verified row_count.',
      },
      curl: {
        label: 'curl Example',
        heading: 'Executable Request',
        body: `curl -X POST https://shincore.internal \\
  -H "Authorization: Bearer \${SHINCORE_API_TOKEN}" \\
  -H "Content-Type: application/json" \\
  -d '{"seed_id":"seed_019","parquet_path":"checkpoints/seed_019.parquet","row_count":125000}'`,
      },
      changelog: {
        label: 'How OpenAPI Saved the Release',
        heading: 'Blocked Truncated Parquet Merges Before Batch Run',
        body: 'Making row_count required in the OpenAPI 3.1 schema updated reference docs, curl examples, and the 422 validation note together before consolidation jobs merged partial files.',
      },
    },
  },
  {
    id: 'upload-storage-spec',
    tab: 'Upload Storage Spec',
    spec: `POST /v2/ingest/uploads
summary: Register an upload for ingest-worker
requestBody:
  required: true
  schema:
    object_key: string   # replaced local_path
    sha256: string
responses:
  "202": Queued for ingest-worker
  "410": Local disk paths removed (use object_key)`,
    outputs: {
      reference: {
        label: 'Reference Docs',
        heading: 'POST /v2/ingest/uploads',
        body: 'Accepts object_key and sha256 so stateless ingest-worker pods fetch from shared object storage instead of failing with ENOENT on ./uploads/<originalname>.',
      },
      curl: {
        label: 'curl Example',
        heading: 'Executable Request',
        body: `curl -X POST https://shincore.internal \\
  -H "Authorization: Bearer \${SHINCORE_API_TOKEN}" \\
  -H "Content-Type: application/json" \\
  -d '{"object_key":"sweeps/2026-12/batch-04.bin","sha256":"9f86d0..."}'`,
      },
      changelog: {
        label: 'How OpenAPI Saved the Release',
        heading: 'Caught Breaking Field Rename in CI',
        body: 'During the Upload Storage Spec migration, replacing local_path with object_key in one OpenAPI 3.1 schema updated the reference table, curl snippet, and 410 migration note together before callers hit ENOENT in staging.',
      },
    },
  },
  {
    id: 'rag-indexing-guide',
    tab: 'RAG Indexing Guide',
    spec: `POST /v2/rag/query
summary: Query H2-chunked documentation index
requestBody:
  required: true
  schema:
    query: string
    status:
      type: string
      enum: [approved]   # replaced active
responses:
  "200": Ranked H2 sections with Hit@3 metadata
  "400": Invalid frontmatter status filter`,
    outputs: {
      reference: {
        label: 'Reference Docs',
        heading: 'POST /v2/rag/query',
        body: 'Searches H2-preserved documentation chunks filtered by frontmatter status: approved so deprecated pages never tie on vector similarity.',
      },
      curl: {
        label: 'curl Example',
        heading: 'Executable Request',
        body: `curl -X POST https://shincore.internal \\
  -H "Authorization: Bearer \${SHINCORE_API_TOKEN}" \\
  -H "Content-Type: application/json" \\
  -d '{"query":"revoke exposed token","status":"approved"}'`,
      },
      changelog: {
        label: 'How OpenAPI Saved the Release',
        heading: 'Eliminated Silent Zero-Chunk Queries',
        body: 'Restricting status to enum [approved] in OpenAPI 3.1 caught callers still sending status: active and synced reference docs, curl examples, and 400 error guidance in one edit.',
      },
    },
  },
  {
    id: 'gateway-tls-rotation',
    tab: 'Gateway TLS Rotation',
    spec: `POST /v2/gateways/tls-verify
summary: Verify TLS 1.3 handshake across pool hosts
requestBody:
  required: true
  schema:
    hosts:
      type: array
      minItems: 2   # tel-gw-01 and tel-gw-02
responses:
  "200": All gateway nodes serving valid cert (> 80 days)
  "409": Host certificate mismatch across pool`,
    outputs: {
      reference: {
        label: 'Reference Docs',
        heading: 'POST /v2/gateways/tls-verify',
        body: 'Checks TLS 1.3 negotiation and certificate expiration dates across both tel-gw-01 and tel-gw-02 after nginx -t and graceful reload.',
      },
      curl: {
        label: 'curl Example',
        heading: 'Executable Request',
        body: `curl -X POST https://shincore.internal \\
  -H "Authorization: Bearer \${SHINCORE_API_TOKEN}" \\
  -H "Content-Type: application/json" \\
  -d '{"hosts":["tel-gw-01.shincore.internal","tel-gw-02.shincore.internal"]}'`,
      },
      changelog: {
        label: 'How OpenAPI Saved the Release',
        heading: 'Enforced Multi-Node Pool Parity',
        body: 'Setting minItems: 2 on hosts in OpenAPI 3.1 prevented single-node reload scripts from passing verification while tel-gw-02 still served an expiring leaf certificate.',
      },
    },
  },
];

const VIEW_KEYS = ['reference', 'curl', 'changelog'];

export default function OpenApiSourceCard() {
  const [caseIdx, setCaseIdx] = useState(1);
  const [view, setView] = useState('changelog');

  const activeCase = SPEC_CASES[caseIdx] || SPEC_CASES[0];
  const active = activeCase.outputs[view];

  function handleCaseChange(idx) {
    setCaseIdx(idx);
    setView('changelog');
  }

  return (
    <section className={styles.wrap} aria-labelledby="openapi-ssot-heading">
      <div className={styles.header}>
        <span className={styles.eyebrow}>SINGLE-SOURCE PUBLISHING</span>
        <h2 id="openapi-ssot-heading" className={styles.heading}>
          One OpenAPI 3.1 Spec, Three Outputs
        </h2>
        <p className={styles.lead}>
          Paired with all four editorial diff and merge-request workflows above: updating one schema constraint updates reference tables, curl commands, and release notes together.
        </p>
      </div>

      <div className={styles.tabRow} role="tablist" aria-label="OpenAPI workflow case studies" style={{ marginBottom: '0.85rem' }}>
        {SPEC_CASES.map((entry, idx) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={idx === caseIdx}
            className={`${styles.tab} ${idx === caseIdx ? styles.tabActive : ''}`}
            onClick={() => handleCaseChange(idx)}
          >
            {entry.tab}
          </button>
        ))}
      </div>

      <div className={styles.grid}>
        <div className={styles.pane}>
          <span className={styles.paneLabel}>SOURCE SPEC (OPENAPI 3.1)</span>
          <pre className={styles.code}>{activeCase.spec}</pre>
        </div>

        <div className={styles.pane}>
          <div className={styles.tabRow} role="tablist" aria-label="Generated OpenAPI outputs">
            {VIEW_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={view === key}
                className={`${styles.tab} ${view === key ? styles.tabActive : ''}`}
                onClick={() => setView(key)}
              >
                {activeCase.outputs[key].label}
              </button>
            ))}
          </div>
          <h3 className={styles.outputTitle}>{active.heading}</h3>
          <pre className={styles.code}>{active.body}</pre>
          <Link to="/api-explorer" className={styles.explorerLink}>
            Open Interactive API Playground
          </Link>
        </div>
      </div>
    </section>
  );
}
