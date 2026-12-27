import React, { useEffect, useState } from 'react';
import styles from './DocsDiffViewer.module.css';

const DEFAULT_CASES = [
  {
    id: 'modeler',
    title: 'Modeling & Simulation',
    context: 'Journey 01 (modeler): Distributed parameter-sweep checkpointing and run reproducibility',
    rawDraft: [
      'Subject: FW: Saving intermediate sweep checkpoints before the overnight batch',
      '',
      'Hey modelers, when running a 64-seed Monte Carlo sweep across worker nodes, just dump each step output to /tmp/sweep_out/ with random() so restarts pick back up fast.',
      '',
      "Don't kill the launcher pod until all ranks finish writing, otherwise the partial files get corrupted. After the job wraps up, the CSV summaries should be merged on the login node and double-checked whenever someone has time.",
      '',
      'Click around the run folder afterward to make sure the numbers look reasonable.',
    ].join('\n'),
    editedDraft: [
      '## Checkpointing Distributed Monte Carlo Parameter Sweeps',
      '',
      'Write deterministic per-seed checkpoints to the persistent run volume so interrupted workers resume cleanly without corrupting completed simulation steps.',
      '',
      'Warning: Never write sweep checkpoints to node-local /tmp/sweep_out/. Ephemeral pod storage is deleted on node preemption or pod eviction, losing all completed seeds on that worker.',
      '',
      'Prerequisites: Persistent volume mounted at /home/jovyan/runs/<run_id> (read-write across assigned workers), fixed PRNG seed manifest (seeds.yaml), and active batch queue quota.',
      '',
      '1. Derive a deterministic per-task seed from the manifest index rather than unseeded random() calls so re-executed tasks reproduce identical trajectories.',
      '',
      '2. Write each checkpoint to a temporary sibling file and rename atomically onto the final path after flush:',
      '   shincore-sim run --seed-id "$SEED_ID" --out "/home/jovyan/runs/${RUN_ID}/tmp/${SEED_ID}.parquet"',
      '   mv "/home/jovyan/runs/${RUN_ID}/tmp/${SEED_ID}.parquet" "/home/jovyan/runs/${RUN_ID}/checkpoints/${SEED_ID}.parquet"',
      '',
      '3. Configure worker retry rules to skip any SEED_ID whose target file already exists under checkpoints/.',
      '',
      '4. Run the consolidation job inside a batch worker (never on the shared login node) to merge Parquet partitions into summary.parquet.',
      '',
      '5. Verify expected row counts and schema integrity before releasing compute nodes:',
      '   python3 -c "import pyarrow.parquet as pq; t = pq.read_table(\'summary.parquet\'); print(t.num_rows, t.column_names)"',
    ].join('\n'),
    notes: [
      {
        label: 'Surfaced ephemeral storage risk',
        detail: 'Moved node-local /tmp deletion behavior into a top-level Warning block before Step 1 so preemption never wipes overnight simulation progress.',
      },
      {
        label: 'Deterministic seeding',
        detail: 'Replaced unseeded random() calls with manifest-indexed seeds so retried simulation partitions reproduce bit-consistent outputs.',
      },
      {
        label: 'Atomic checkpoint rename',
        detail: 'Staging into tmp/ and moving onto checkpoints/ after flush prevents truncated Parquet files when a worker terminates mid-write.',
      },
      {
        label: 'Protected shared login node',
        detail: 'Moved summary aggregation off the interactive login node onto a batch worker with an explicit PyArrow row and schema check.',
      },
      {
        label: 'Active imperative voice',
        detail: 'Converted passive notes ("should be merged", "double-checked") into direct step verbs (Derive, Write, Configure, Run, Verify).',
      },
    ],
  },
  {
    id: 'kubernetes',
    title: 'Kubernetes Microservices',
    context: 'Journey 02 (kubernetes): GitOps staging release for ingest-api and ingest-worker',
    rawDraft: [
      'Subject: FW: Quick note on the new CSV upload endpoint before QA',
      '',
      'Hey folks, the new upload route in ingest-api just saves incoming files straight into ./uploads/<originalname> on the container and pushes the filename onto the ingest queue so ingest-worker can parse it later.',
      '',
      "Tag the image :latest and push it so ArgoCD picks it up. QA mentioned files vanish whenever ingest-api redeploys and the worker keeps throwing ENOENT in staging, and the file should be deleted right after reading so disk space doesn't fill up.",
      '',
      'Just click around the staging UI with a sample CSV to confirm rows show up eventually.',
    ].join('\n'),
    editedDraft: [
      '## Deploying Multi-Service Upload Handling on Kubernetes',
      '',
      'Pin an immutable image tag (0.1.0) in helm/values-stage.yaml and store uploaded files in shared S3-compatible object storage so ingest-api and ingest-worker remain decoupled across pod restarts.',
      '',
      'Warning: Never write user uploads to local container disk or deploy mutable :latest tags. Separate pods do not share local filesystems, and mutable tags break repeatable ArgoCD rollbacks.',
      '',
      'Prerequisites: Shared bucket (UPLOAD_BUCKET) injected via Kubernetes Secret/ConfigMap runtime environment variables, 512Mi memory limit declared in helm/values-stage.yaml, and ArgoCD sync access to k8s-apps-stage-01.',
      '',
      '1. Generate a server-side UUID key (never pass client originalname into paths) and upload to object storage before enqueueing:',
      '   const objectKey = `uploads/${crypto.randomUUID()}.csv`;',
      '   await s3.putObject({ Bucket: process.env.UPLOAD_BUCKET, Key: objectKey, Body: req.file.buffer });',
      '   await queue.add("ingest", { bucket: process.env.UPLOAD_BUCKET, key: objectKey });',
      '',
      '2. Read the object by key inside ingest-worker and commit parsed rows idempotently keyed by job.id before deleting the staged object:',
      '   const body = await s3.getObject({ Bucket: job.data.bucket, Key: job.data.key });',
      '   await persistParsedRows(job.id, body);',
      '   await s3.deleteObject({ Bucket: job.data.bucket, Key: job.data.key });',
      '',
      '3. Promote immutable tag 0.1.0 in helm/values-stage.yaml through GitLab CI rather than pushing :latest.',
      '',
      '4. Trigger a rolling restart of ingest-api between upload and worker execution to verify pod isolation does not drop queued files.',
      '',
      '5. Confirm pod readiness in k8s-apps-stage-01 and verify the staged object was cleaned up after commit:',
      '   kubectl get pods -n k8s-apps-stage-01 && aws s3api head-object --bucket "$UPLOAD_BUCKET" --key "$OBJECT_KEY"',
    ].join('\n'),
    notes: [
      {
        label: 'Pod filesystem boundary',
        detail: 'Surfaced separate container filesystems and ephemeral disks in a top-level Warning before Step 1 so readers see why local ./uploads triggered ENOENT.',
      },
      {
        label: 'Immutable release tag',
        detail: 'Replaced mutable :latest with explicit tag 0.1.0 and 512Mi memory limits inside helm/values-stage.yaml for deterministic ArgoCD reconciliation.',
      },
      {
        label: 'Path traversal and retry safety',
        detail: 'Replaced untrusted originalname with crypto.randomUUID() and placed deleteObject after database commit so retried jobs never lose input data.',
      },
      {
        label: 'Active imperative voice',
        detail: 'Replaced passive phrasing ("should be deleted") with direct step verbs (Generate, Read, Promote, Trigger, Confirm).',
      },
      {
        label: 'Controlled vocabulary',
        detail: 'Replaced "click around" with scoped runtime environment variables, kubectl rollout checks, and a deterministic head-object verification command.',
      },
    ],
  },
  {
    id: 'aiDataScience',
    title: 'AI & Data Science',
    context: 'Journey 03 (aiDataScience): Header-aware RAG chunking and corpus indexing pipeline',
    rawDraft: [
      'Subject: FW: Updating the RAG docs indexer before Friday',
      '',
      'Hey team, our embedding script just slices the raw Markdown pages every 2000 characters and pushes everything under docs/ straight into the vector table.',
      '',
      "Don't worry about frontmatter fields or old v1 pages because semantic search usually figures out which guide is newer. When a chunk starts with 'Run it again with --force', the LLM normally guesses the right CLI command anyway.",
      '',
      'Try asking the chatbot a couple questions afterward to see if answers look okay.',
    ].join('\n'),
    editedDraft: [
      '## Indexing Header-Aware Documentation Chunks for RAG',
      '',
      'Split Markdown pages along H2 and H3 headings and enforce YAML frontmatter metadata filters before vector search so retrieval returns current, self-contained procedures.',
      '',
      'Warning: Never slice technical procedures by fixed character count or index unfiltered deprecated pages. Mid-step splits strip command context, and v1/v2 pages score nearly identically on vector similarity alone.',
      '',
      'Prerequisites: Built static/llms-full.txt corpus passing scripts/validate_docs.py with all 6 required YAML fields (title, description, doc_type, system_scope, status, last_reviewed).',
      '',
      '1. Parse each Markdown page by H2 and H3 boundaries so every chunk holds one self-contained task alongside its parent heading path.',
      '',
      '2. Attach status, system_scope, and doc_type as structured metadata columns on every stored vector record.',
      '',
      '3. Apply hard pre-filters (status = "active" and matching system_scope) before computing top-k similarity:',
      '   python3 scripts/index_rag.py --input static/llms-full.txt --require-status active',
      '',
      '4. Rewrite orphaned pronouns ("it", "the flag above") inside source guides into explicit command and flag names.',
      '',
      '5. Run the regression query check and confirm zero deprecated chunks appear in top-3 results:',
      '   python3 scripts/index_rag.py --verify-no-deprecated --top-k 3',
    ].join('\n'),
    notes: [
      {
        label: 'Stopped mid-step slicing',
        detail: 'Replaced fixed 2000-character cuts with H2/H3 header-aware splitting so prerequisites and commands stay inside the same vector context.',
      },
      {
        label: 'Blocked stale v1 leakage',
        detail: 'Added hard pre-filtering on status = "active" because deprecated and current guides share nearly identical phrasing and tie on vector similarity.',
      },
      {
        label: 'Enforced 6-field schema',
        detail: 'Tied ingestion directly to scripts/validate_docs.py so missing doc_type, system_scope, or last_reviewed values fail before indexing.',
      },
      {
        label: 'Eliminated ambiguous pronouns',
        detail: 'Replaced vague references ("Run it again") with explicit command names so retrieved chunks stand alone out of page order.',
      },
      {
        label: 'Repeatable verification gate',
        detail: 'Replaced ad-hoc chatbot spot checks with an automated top-3 deprecated-leak verification command.',
      },
    ],
  },
  {
    id: 'secOps',
    title: 'SecOps & Compliance',
    context: 'Journey 04 (secOps): Telemetry gateway TLS rotation (tel-gw-01 and tel-gw-02)',
    rawDraft: [
      'Subject: FW: Updating the internal telemetry gateway certs before Friday',
      '',
      "Hey team, so when the TLS certs on the telemetry gateways (tel-gw-01 and tel-gw-02) are about to expire, a manual rotation has to be performed by whoever is on call because auto-renewal isn't enabled on the legacy DMZ boxes yet.",
      '',
      "First make sure your SSH key is added to the bastion whitelist and you have logged in using 2FA. Don't restart the nginx service until the new .pem bundle has been copied over to /etc/ssl/shincore/ and validated, otherwise active agent connections will be dropped immediately and trigger a SEV-2 alert!",
      '',
      'After copying the files from Vault (vault kv get -field=bundle secret/tel-gw/prod > /etc/ssl/shincore/bundle.pem), the config syntax should be tested with nginx -t and then systemctl reload nginx is executed so zero downtime occurs. Finally, click on the Grafana TLS dashboard or run openssl to verify the new expiration date and that old SSL 1.1 connections are still blocked.',
    ].join('\n'),
    editedDraft: [
      '## Rotating TLS Certificates on Production Telemetry Gateways',
      '',
      'Rotate the server TLS certificate bundle on tel-gw-01 and tel-gw-02 at least 7 days before expiration to prevent telemetry ingestion outages.',
      '',
      'Warning: Avoid disrupting active agent connections. Validate the new certificate bundle with nginx -t before reloading the service, and always use systemctl reload nginx rather than restart. Restarting nginx drops active telemetry streams and triggers a SEV-2 alert.',
      '',
      'Prerequisites: Jump-host SSH key registered on the bastion.shincore.internal allowlist (see Jump-Host Access Policy), phishing-resistant MFA session active on the jump host, and read permissions for secret/tel-gw/prod in ShinCore Vault.',
      '',
      '1. Sign in to bastion.shincore.internal and open an SSH session to tel-gw-01.shincore.internal.',
      '',
      '2. Retrieve the updated certificate bundle from Vault and write it with root ownership and restricted permissions:',
      '   vault kv get -field=bundle secret/tel-gw/prod | sudo tee /etc/ssl/shincore/bundle.pem > /dev/null',
      '   sudo chmod 640 /etc/ssl/shincore/bundle.pem',
      '',
      '3. Test nginx syntax before applying changes (confirm output displays "syntax is ok" and "test is successful"):',
      '   sudo nginx -t',
      '',
      '4. Reload nginx gracefully without dropping active agent connections, then repeat Steps 1 through 4 on tel-gw-02.shincore.internal:',
      '   sudo systemctl reload nginx',
      '',
      '5. Verify live TLS 1.3 negotiation and certificate dates from the jump host, then confirm both hosts show Valid (> 80 days) under Production Gateways in the Grafana TLS Certificate Monitor dashboard:',
      '   openssl s_client -connect tel-gw-01.shincore.internal:443 -tls1_3 < /dev/null 2>/dev/null | openssl x509 -noout -dates',
    ].join('\n'),
    notes: [
      {
        label: 'Surfaced outage risk first',
        detail: 'Moved the buried SEV-2 warning from the middle of a 180-word email into a top-level Warning block so engineers and AI agents see reload versus restart before running any command.',
      },
      {
        label: 'Separated prereqs, steps, and checks',
        detail: 'Split mixed narrative prose into dedicated prerequisites, numbered execution steps, and live verification for deterministic reading and header-based RAG chunking.',
      },
      {
        label: 'Closed operational gaps',
        detail: 'Replaced unprivileged > redirection with sudo tee and chmod 640, added expected nginx -t output, required repeating Steps 1 through 4 on tel-gw-02, and added concrete openssl flags.',
      },
      {
        label: 'Active imperative voice',
        detail: 'Replaced passive phrases ("should be tested", "is executed") with direct verbs (Sign in, Retrieve, Test, Reload) so ownership and order stay unambiguous.',
      },
      {
        label: 'Controlled vocabulary',
        detail: 'Replaced whitelist, 2FA, click on, and SSL with allowlist, MFA, select, and TLS 1.3 to satisfy automated Vale rules and keep terminology consistent.',
      },
    ],
  },
];

function renderEditedDoc(text) {
  const blocks = text.split('\n\n');

  return blocks.map((block, idx) => {
    if (block.startsWith('## ')) {
      return (
        <h4 key={idx} className={styles.docHeading}>
          {block.replace(/^##\s+/, '')}
        </h4>
      );
    }

    if (block.startsWith('Warning:') || block.startsWith('Note:') || block.startsWith('Scope:')) {
      const colonAt = block.indexOf(':');
      const label = block.slice(0, colonAt);
      const body = block.slice(colonAt + 1).trim();
      const isWarn = label === 'Warning';

      return (
        <div
          key={idx}
          className={`${styles.docCallout} ${isWarn ? styles.docCalloutWarn : styles.docCalloutInfo}`}
        >
          <span className={styles.docCalloutTitle}>{label}</span>
          <p className={styles.docCalloutBody}>{body}</p>
        </div>
      );
    }

    if (block.startsWith('Prerequisites:')) {
      const body = block.slice('Prerequisites:'.length).trim();
      return (
        <p key={idx} className={styles.docPrereq}>
          <strong>Prerequisites:</strong> {body}
        </p>
      );
    }

    const lines = block.split('\n');
    if (/^\d+\.\s+/.test(lines[0])) {
      const stepMatch = lines[0].match(/^(\d+)\.\s+(.*)$/);
      const codeLines = lines.slice(1).map((line) => line.replace(/^   /, '')).join('\n');

      return (
        <div key={idx} className={styles.docStep}>
          <div className={styles.docStepHeader}>
            <span className={styles.docStepBadge}>{stepMatch[1]}</span>
            <span className={styles.docStepText}>{stepMatch[2]}</span>
          </div>
          {codeLines ? <pre className={styles.docTerminal}>{codeLines}</pre> : null}
        </div>
      );
    }

    return (
      <p key={idx} className={styles.docParagraph}>
        {block}
      </p>
    );
  });
}

const POSTIT_CLASS_BY_ID = {
  modeler: styles.postitYellow,
  kubernetes: styles.postitBlue,
  aiDataScience: styles.postitPink,
  secOps: styles.postitMint,
};

export default function DocsDiffViewer({ cases = DEFAULT_CASES }) {
  const [caseIndex, setCaseIndex] = useState(0);
  const [noteIndex, setNoteIndex] = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const [replayKey, setReplayKey] = useState(0);

  const activeCase = cases[caseIndex] || cases[0];
  const activeNote = activeCase.notes[noteIndex] || activeCase.notes[0];
  const fullDraft = activeCase.rawDraft;
  const isTyping = typedCount < fullDraft.length;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setTypedCount(fullDraft.length);
      return undefined;
    }

    setTypedCount(0);
    const timer = window.setInterval(() => {
      setTypedCount((prev) => {
        if (prev >= fullDraft.length) {
          window.clearInterval(timer);
          return fullDraft.length;
        }
        return prev + 1;
      });
    }, 26);

    return () => window.clearInterval(timer);
  }, [activeCase.id, fullDraft, replayKey]);

  function handleSelectCase(nextIndex) {
    setCaseIndex(nextIndex);
    setNoteIndex(0);
  }

  return (
    <section className={styles.sectionWrap} aria-labelledby="editorial-samples-heading">
      <div className={styles.sectionHeader}>
        <span className={styles.sectionEyebrow}>TECHNICAL EDITING SAMPLES</span>
        <h2 id="editorial-samples-heading" className={styles.sectionHeading}>
          Before-and-After Editorial Samples
        </h2>
        <p className={styles.sectionLead}>
          Simulated raw engineer drafts paired with edited documentation output. Switch tabs and click each numbered callout to inspect what changed and why.
        </p>
      </div>

      <div className={styles.viewer}>
        <div className={styles.topBar}>
          <div>
            <span className={styles.eyebrow}>EDITORIAL DIFF CASE STUDY</span>
            <h3 className={styles.title}>{activeCase.title}</h3>
            <p className={styles.subtitle}>{activeCase.context}</p>
          </div>

          <div className={styles.caseTabs} role="tablist" aria-label="Edit case studies">
            {cases.map((entry, idx) => (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={idx === caseIndex}
                className={`${styles.caseTab} ${idx === caseIndex ? styles.caseTabActive : ''}`}
                onClick={() => handleSelectCase(idx)}
              >
                {entry.title}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.columns}>
          <div
            className={`${styles.pane} ${styles.paneBefore} ${
              POSTIT_CLASS_BY_ID[activeCase.id] || styles.postitYellow
            }`}
          >
            <div className={styles.paneHeaderRow}>
              <span className={styles.paneLabel}>RAW ENGINEER DRAFT</span>
              <button
                type="button"
                className={styles.replayBtn}
                onClick={() =>
                  isTyping
                    ? setTypedCount(fullDraft.length)
                    : setReplayKey((count) => count + 1)
                }
              >
                {isTyping ? 'Show all' : 'Replay'}
              </button>
            </div>
            <pre className={styles.codeBlock} aria-label={fullDraft}>
              {fullDraft.slice(0, typedCount)}
              {isTyping ? <span className={styles.penCaret} aria-hidden="true" /> : null}
            </pre>
          </div>

          <div className={`${styles.pane} ${styles.paneAfter}`}>
            <span className={styles.paneLabel}>PUBLISHED DOCS PAGE</span>
            <div className={styles.docPreview}>{renderEditedDoc(activeCase.editedDraft)}</div>
          </div>
        </div>

        <div className={styles.notesArea}>
          <div className={styles.notePills} role="tablist" aria-label="Edit rationale annotations">
            {activeCase.notes.map((note, idx) => (
              <button
                key={note.label}
                type="button"
                role="tab"
                aria-selected={idx === noteIndex}
                className={`${styles.notePill} ${idx === noteIndex ? styles.notePillActive : ''}`}
                onClick={() => setNoteIndex(idx)}
              >
                {`${idx + 1}. ${note.label}`}
              </button>
            ))}
          </div>

          <p className={styles.noteDetail}>{activeNote.detail}</p>
        </div>
      </div>
    </section>
  );
}
