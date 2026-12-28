import React, { useState } from 'react';
import styles from './PrReviewShowcase.module.css';

const PR_CASES = [
  {
    id: 'gateway-tls-parity',
    tab: 'Gateway TLS Rotation',
    mrId: '!142',
    mrTitle: 'docs(gateway): note nginx reload timeout after cert swap',
    branch: 'docs/gateway-reload-timeout -> main',
    pipelineStatus: 'Pipeline passed: vale, validate_docs, eval_retrieval',
    file: 'docs/how-to-guides/gateway-tls-rotation.md',
    oldLineNum: 42,
    newLineNum: 42,
    oldLine: '- Reload nginx on `tel-gw-01` after swapping the leaf certificate.',
    addedLine:
      '+ Reload nginx on `tel-gw-01` with timeout `30` after swapping the leaf certificate.',
    reviewer: 'Ted Shin',
    reviewerRole: 'Technical Writer · Maintainer',
    comment:
      'Vale already cleared style and spelling on this MR. Good rule of thumb for any host-level reload step: attach units to every numeric timeout, list all active nodes in the pool, and pair the command with a verification check. Could you also check if the rollback section below needs tel-gw-02?',
    suggestion:
      'Reload nginx on both tel-gw-01 and tel-gw-02 with a 30s drain timeout, then confirm TLS 1.3 handshakes on each host.',
    authorReply:
      'Applied the suggestion, tested the 30s drain flag against both nodes in staging, and added tel-gw-02 plus the TLS 1.3 check to the rollback step below.',
    followUpCheck:
      'Follow-up verified: added tel-gw-02 parity, explicit 30s unit, and post-reload verification step.',
    why: 'Keeps automated style rules in CI so human MR coaching focuses on fleet parity and safe verification.',
  },
  {
    id: 'ingest-upload-cleanup',
    tab: 'Upload Storage Spec',
    mrId: '!148',
    mrTitle: 'docs(ingest): add worker queue recovery note for missing paths',
    branch: 'docs/ingest-worker-stall -> main',
    pipelineStatus: 'Pipeline passed: vale, validate_docs, eval_retrieval',
    file: 'docs/operational-workflows/ingest-upload-recovery.md',
    oldLineNum: 67,
    newLineNum: 67,
    oldLine: '- Restart `ingest-worker` if upload tasks stop draining.',
    addedLine:
      '+ Run `shincore-queue flush --all` if `ingest-worker` stalls on missing upload paths.',
    reviewer: 'Ted Shin',
    reviewerRole: 'Technical Writer · Maintainer',
    comment:
      'Thanks for documenting recovery right after the object_key migration. For future runbooks, order recovery from lowest blast radius up: scoped retry first, then destructive cleanup behind an explicit queue flag instead of --all. Does the worker restart section below also assume local_path?',
    suggestion:
      'Run shincore-queue retry --queue ingest-api --state failed first. Reserve shincore-queue flush --queue ingest-dead-letter for confirmed ENOENT records.',
    authorReply:
      'Applied, linked the 410 response note from POST /v2/ingest/uploads, and updated the restart section below to reference object_key.',
    followUpCheck:
      'Follow-up verified: scoped retry ordered ahead of dead-letter cleanup and linked to the OpenAPI migration note.',
    why: 'Protects active tenant jobs during an incident while keeping the tone collaborative and fast to accept.',
  },
];

export default function PrReviewShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [applied, setApplied] = useState(false);
  const [resolved, setResolved] = useState(false);

  const item = PR_CASES[activeIdx] || PR_CASES[0];

  function handleTab(idx) {
    setActiveIdx(idx);
    setApplied(false);
    setResolved(false);
  }

  return (
    <section className={styles.wrap} aria-labelledby="pr-review-heading">
      <div className={styles.header}>
        <span className={styles.eyebrow}>CONTRIBUTOR REVIEW SAMPLES</span>
        <h2 id="pr-review-heading" className={styles.heading}>
          Merge-Request Review in Practice
        </h2>
        <p className={styles.lead}>
          GitLab-style inline review threads on the Gateway TLS Rotation and Upload Storage Spec workflows above, showing pipeline gates, suggested changes, author follow-through, and thread resolution.
        </p>
      </div>

      <div className={styles.card}>
        <div className={styles.mrHeader}>
          <div className={styles.mrTitleRow}>
            <span className={styles.mrStateBadge}>{resolved ? "Ready to merge" : "Open"}</span>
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

        <div className={styles.diffBox}>
          <div className={styles.diffFileHeader}>
            <code>{item.file}</code>
            <span className={styles.threadStatus}>
              {resolved ? 'Thread resolved' : '1 unresolved thread'}
            </span>
          </div>

          <div className={styles.diffRowOld}>
            <span className={styles.gutter}>{item.oldLineNum}</span>
            <code className={styles.diffCodeOld}>{item.oldLine}</code>
          </div>
          <div className={styles.diffRowNew}>
            <span className={styles.gutter}>{item.newLineNum}</span>
            <code className={styles.diffCodeNew}>
              {applied ? `+ ${item.suggestion}` : item.addedLine}
            </code>
          </div>
        </div>

        <div className={styles.threadBox}>
          <div className={styles.commentMeta}>
            <strong className={styles.authorName}>{item.reviewer}</strong>
            <span className={styles.roleBadge}>{item.reviewerRole}</span>
            <span className={styles.lineRef}>commented on line {item.newLineNum}</span>
          </div>

          <p className={styles.commentText}>{item.comment}</p>

          <div className={styles.suggestionBox}>
            <div className={styles.suggestionHeader}>
              <span>Suggested change</span>
              <span>{applied ? 'Applied to branch' : '-1 / +1 line'}</span>
            </div>
            <pre className={styles.suggestionCode}>{item.suggestion}</pre>
          </div>

          <div className={styles.actionRow}>
            <button
              type="button"
              className={styles.applyBtn}
              onClick={() => setApplied((prev) => !prev)}
            >
              {applied ? 'Revert suggestion' : 'Apply suggestion'}
            </button>
            <button
              type="button"
              className={styles.resolveBtn}
              onClick={() => setResolved((prev) => !prev)}
            >
              {resolved ? 'Reopen thread' : 'Resolve thread'}
            </button>
            <span className={styles.statusText}>
              {applied ? item.followUpCheck : item.why}
            </span>
          </div>

          {applied || resolved ? (
            <div className={styles.replyBox}>
              <div className={styles.commentMeta}>
                <strong className={styles.authorName}>Service Engineer</strong>
                <span className={styles.authorBadge}>Author</span>
              </div>
              <p className={styles.replyText}>{item.authorReply}</p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
