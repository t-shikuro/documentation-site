import React, { useState } from 'react';
import styles from './PrReviewShowcase.module.css';

const PR_CASES = [
  {
    id: 'batch-checkpoint-runbook',
    tab: 'Batch Checkpoint Runbook',
    mrId: '!139',
    mrTitle: 'docs(simulation): add checkpoint recovery note for parameter sweeps',
    branch: 'docs/sweep-checkpoint-recovery -> main',
    pipelineStatus: 'Pipeline passed: vale, validate_docs, eval_retrieval',
    file: 'docs/operational-workflows/cloud-native-simulation-workloads.md',
    threads: [
      {
        id: 'batch-1',
        lineNum: 38,
        oldLine: '- Re-run shincore-cli submit seeds.yaml if a batch worker exits early.',
        addedLine:
          '+ Delete the output directory and re-run shincore-cli submit seeds.yaml if a worker fails.',
        comment:
          'Stage each seed file in tmp/ and move it atomically after flush so a crashed worker never leaves a partial Parquet file.',
        suggestion:
          'Write each checkpoint to tmp/ and mv atomically into /home/jovyan/runs/${RUN_ID}/checkpoints/${SEED_ID}.parquet after flush.',
        authorReply:
          'Applied. Confirmed tmp/ staging prevents truncated files inside checkpoints/ during worker retries.',
      },
      {
        id: 'batch-2',
        lineNum: 64,
        oldLine: '- Check that outputs/ contains summary.parquet when the job finishes.',
        addedLine: '+ Confirm summary.parquet exists in outputs/.',
        comment:
          'A truncated file passes an existence check after a mid-write crash. Pair it with a schema and row-count check.',
        suggestion:
          'Verify summary.parquet row count and expected columns with PyArrow before marking the sweep complete.',
        authorReply:
          'Added the PyArrow row-count and column check right under the atomic move step.',
      },
    ],
  },
  {
    id: 'upload-storage-spec',
    tab: 'Upload Storage Spec',
    mrId: '!141',
    mrTitle: 'docs(ingest): document staged object cleanup after worker commit',
    branch: 'docs/ingest-object-cleanup -> main',
    pipelineStatus: 'Pipeline passed: vale, validate_docs, eval_retrieval',
    file: 'docs/how-to-guides/kubernetes-microservice-onboarding.md',
    threads: [
      {
        id: 'upload-1',
        lineNum: 67,
        oldLine: '- Delete the uploaded file inside ingest-worker as soon as parsing starts.',
        addedLine: '+ Delete the staged object right after reading it in ingest-worker.',
        comment:
          'If the pod restarts between read and write, deleting early drops the payload. Commit keyed by job.id first.',
        suggestion:
          'Commit parsed rows idempotently keyed by job.id before calling s3.deleteObject on job.data.key.',
        authorReply:
          'Moved s3.deleteObject after persistParsedRows(job.id, body) so retries stay safe.',
      },
      {
        id: 'upload-2',
        lineNum: 89,
        oldLine: '- Deploy ingest-api with default staging values.',
        addedLine: '+ Promote tag latest in helm/values-stage.yaml so ArgoCD syncs the change.',
        comment:
          'Mutable tags like latest make rollbacks ambiguous across pods. Pin an explicit version tag instead.',
        suggestion:
          'Promote immutable tag 0.1.0 in helm/values-stage.yaml through GitLab CI rather than pushing latest.',
        authorReply:
          'Updated helm/values-stage.yaml to 0.1.0 and aligned the rollback step below.',
      },
    ],
  },
  {
    id: 'rag-indexing-guide',
    tab: 'RAG Indexing Guide',
    mrId: '!144',
    mrTitle: 'docs(rag): filter frontmatter status before embedding llms-full.txt',
    branch: 'docs/rag-status-filter -> main',
    pipelineStatus: 'Pipeline passed: vale, validate_docs, eval_retrieval',
    file: 'docs/operational-workflows/jupyterhub/rag-embedding-pipeline-tutorial.md',
    threads: [
      {
        id: 'rag-1',
        lineNum: 54,
        oldLine: '- Split Markdown pages every 2000 characters and embed all sections.',
        addedLine:
          '+ Split llms-full.txt on H2 headers and keep chunks where status equals active.',
        comment:
          'Our frontmatter validator enforces status: approved rather than active, so filtering on active returns zero chunks.',
        suggestion:
          'Split llms-full.txt on H2 headers with the heading preserved in each chunk, and keep only sections with status: approved.',
        authorReply:
          'Switched the filter to status: approved and confirmed all 236 chunks index cleanly.',
      },
      {
        id: 'rag-2',
        lineNum: 92,
        oldLine: '- Print Hit@3 at the end of the pipeline run.',
        addedLine: '+ Log Hit@3 percentage after indexing completes.',
        comment:
          'Hit@3 treats rank 1 and rank 3 alike. Logging Mean Reciprocal Rank alongside it catches ranking drift early.',
        suggestion:
          'Log both Hit@3 and Mean Reciprocal Rank (1 / rank), failing the CI job if Hit@3 drops below 100.0%.',
        authorReply:
          'Added MRR output and matched the CI threshold to scripts/eval_retrieval.py.',
      },
    ],
  },
  {
    id: 'gateway-tls-rotation',
    tab: 'Gateway TLS Rotation',
    mrId: '!148',
    mrTitle: 'docs(gateway): note nginx reload timeout after cert swap',
    branch: 'docs/gateway-reload-timeout -> main',
    pipelineStatus: 'Pipeline passed: vale, validate_docs, eval_retrieval',
    file: 'docs/how-to-guides/gateway-tls-rotation.md',
    threads: [
      {
        id: 'gw-1',
        lineNum: 42,
        oldLine: '- Reload nginx on tel-gw-01 after swapping the leaf certificate.',
        addedLine:
          '+ Reload nginx on tel-gw-01 with timeout 30 after swapping the leaf certificate.',
        comment:
          'Add units to every numeric timeout and list both pool nodes so tel-gw-02 does not keep the expiring cert.',
        suggestion:
          'Write the bundle with sudo tee and chmod 640, run sudo nginx -t, then run sudo systemctl reload nginx on tel-gw-01 and tel-gw-02.',
        authorReply:
          'Applied and tested the 30s drain timeout against both gateway nodes in staging.',
      },
      {
        id: 'gw-2',
        lineNum: 76,
        oldLine: '- Open the dashboard to verify the new certificate.',
        addedLine: '+ Confirm the certificate updated on tel-gw-01.',
        comment:
          'Pair the dashboard check with a TLS 1.3 handshake check across both hosts.',
        suggestion:
          'Run openssl s_client with -tls1_3 against both tel-gw-01 and tel-gw-02 to confirm the renewed dates.',
        authorReply:
          'Added the TLS 1.3 verification command for both hosts.',
      },
    ],
  },
];

export default function PrReviewShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [appliedMap, setAppliedMap] = useState({});
  const [merged, setMerged] = useState(false);

  const item = PR_CASES[activeIdx] || PR_CASES[0];
  const allApplied = item.threads.every((t) => Boolean(appliedMap[t.id]));

  function handleTab(idx) {
    setActiveIdx(idx);
    setAppliedMap({});
    setMerged(false);
  }

  function toggleApplied(id) {
    setAppliedMap((prev) => ({ ...prev, [id]: !prev[id] }));
    setMerged(false);
  }

  return (
    <section className={styles.wrap} aria-labelledby="pr-review-heading">
      <div className={styles.header}>
        <span className={styles.eyebrow}>CONTRIBUTOR REVIEW SAMPLES</span>
        <h2 id="pr-review-heading" className={styles.heading}>
          Merge-Request Review in Practice
        </h2>
        <p className={styles.lead}>
          Follow-up GitLab review threads paired with the four editorial diff case studies above, leaving prose style to Vale while peer comments focus on operational accuracy.
        </p>
      </div>

      <div className={styles.card}>
        <div className={styles.mrHeader}>
          <div className={styles.mrTitleRow}>
            {allApplied ? (
              <button
                type="button"
                className={styles.mrStateBadge}
                style={{
                  cursor: 'pointer',
                  background: merged ? 'rgba(56, 189, 248, 0.22)' : undefined,
                  borderColor: merged ? 'rgba(56, 189, 248, 0.65)' : undefined,
                  color: merged ? '#bae6fd' : undefined,
                }}
                onClick={() => setMerged((prev) => !prev)}
              >
                {merged ? 'Merged' : 'Ready to merge'}
              </button>
            ) : (
              <span className={styles.mrStateBadge}>Open</span>
            )}
            <span className={styles.mrId}>{item.mrId}</span>
            <strong className={styles.mrTitle}>{item.mrTitle}</strong>
          </div>

          <div className={styles.tabs} role="tablist" aria-label="Merge request review examples">
            {PR_CASES.map((entry, idx) => (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                className={`${styles.tab} ${idx === activeIdx ? styles.tabActive : ''}`}
                onClick={() => handleTab(idx)}
              >
                {entry.tab}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.mrMetaRow}>
          <code className={styles.branchText}>{item.branch}</code>
          <span className={styles.pipelineBadge}>{item.pipelineStatus}</span>
        </div>

        <div className={styles.threadList}>
          {item.threads.map((thread) => {
            const isApplied = Boolean(appliedMap[thread.id]);

            return (
              <div key={thread.id} className={styles.diffBox}>
                <div className={styles.diffFileHeader}>
                  <code>
                    {item.file}:{thread.lineNum}
                  </code>
                </div>

                <div className={styles.diffRowOld}>
                  <span className={styles.gutter}>{thread.lineNum}</span>
                  <code className={styles.diffCodeOld}>{thread.oldLine}</code>
                </div>
                <div className={styles.diffRowNew}>
                  <span className={styles.gutter}>{thread.lineNum}</span>
                  <code className={styles.diffCodeNew}>
                    {isApplied ? `+ ${thread.suggestion}` : thread.addedLine}
                  </code>
                </div>

                <div className={styles.threadBox}>
                  <div className={styles.commentMeta}>
                    <strong className={styles.authorName}>Ted Shin</strong>
                    <span className={styles.roleBadge}>Technical Writer · Maintainer</span>
                    <span className={styles.lineRef}>line {thread.lineNum}</span>
                  </div>

                  <p className={styles.commentText}>{thread.comment}</p>

                  <div className={styles.suggestionBox}>
                    <div className={styles.suggestionHeader}>
                      <span>Suggested change</span>
                      <span>{isApplied ? 'Applied to branch' : '-1 / +1 line'}</span>
                    </div>
                    <pre className={styles.suggestionCode}>{thread.suggestion}</pre>
                  </div>

                  <div className={styles.actionRow}>
                    <button
                      type="button"
                      className={styles.applyBtn}
                      onClick={() => toggleApplied(thread.id)}
                    >
                      {isApplied ? 'Revert suggestion' : 'Apply suggestion'}
                    </button>
                  </div>

                  {isApplied ? (
                    <div className={styles.replyBox}>
                      <div className={styles.commentMeta}>
                        <strong className={styles.authorName}>Service Engineer</strong>
                        <span className={styles.authorBadge}>Author</span>
                      </div>
                      <p className={styles.replyText}>{thread.authorReply}</p>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
