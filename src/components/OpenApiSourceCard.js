import React, { useState } from 'react';
import Link from '@docusaurus/Link';
import styles from './OpenApiSourceCard.module.css';

const SPEC_SNIPPET = `POST /v2/ingest/uploads
summary: Register an upload for ingest-worker
requestBody:
  required: true
  schema:
    object_key: string   # replaced local_path
    sha256: string
responses:
  "202": Queued for ingest-worker
  "410": Local disk paths removed (use object_key)`;

const OUTPUT_VIEWS = {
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
};

const VIEW_KEYS = ['reference', 'curl', 'changelog'];

export default function OpenApiSourceCard() {
  const [view, setView] = useState('changelog');
  const active = OUTPUT_VIEWS[view];

  return (
    <section className={styles.wrap} aria-labelledby="openapi-ssot-heading">
      <div className={styles.header}>
        <span className={styles.eyebrow}>SINGLE-SOURCE PUBLISHING</span>
        <h2 id="openapi-ssot-heading" className={styles.heading}>
          One OpenAPI 3.1 Spec, Three Outputs
        </h2>
        <p className={styles.lead}>
          Tied to the Upload Storage Spec refactor above: changing local_path to object_key once in OpenAPI 3.1 kept reference tables, curl commands, and migration notes in sync.
        </p>
      </div>

      <div className={styles.grid}>
        <div className={styles.pane}>
          <span className={styles.paneLabel}>SOURCE SPEC (OPENAPI 3.1)</span>
          <pre className={styles.code}>{SPEC_SNIPPET}</pre>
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
                {OUTPUT_VIEWS[key].label}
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
