import React, { useState } from 'react';
import report from '@site/static/eval-report.json';
import styles from './RetrievalScorecard.module.css';

const METRIC_NOTES = {
  chunks:
    'parse_doc() splits every .md and .mdx file after the closing frontmatter delimiter into intro and H2 sections, keeping headings attached to their commands.',
  hitAt3:
    'Hit@3 measures whether the expected guide appears anywhere inside the top 3 results after stopword removal and status filtering.',
  mrr:
    'Mean Reciprocal Rank averages 1 / rank across all test queries (rank 1 scores 1.00, rank 2 scores 0.50, rank 3 scores 0.33), catching rank drops before a guide misses the top 3.',
};

export default function RetrievalScorecard() {
  const [selectedMetric, setSelectedMetric] = useState('mrr');
  const [selectedCase, setSelectedCase] = useState(0);
  const cases = report.cases || [];
  const activeCase = cases[selectedCase];

  return (
    <section className={styles.wrap} aria-labelledby="retrieval-eval-heading">
      <div className={styles.header}>
        <span className={styles.eyebrow}>AUTOMATED RETRIEVAL CHECK</span>
        <h2 id="retrieval-eval-heading" className={styles.heading}>
          CI Documentation Search Scorecard
        </h2>
        <p className={styles.lead}>
          Generated directly by <code>scripts/eval_retrieval.py</code> on every build using header-aware section chunks, stopword removal, 3x heading weights, and <code>status: {report.statusFilter}</code> filtering. The 10 benchmark queries test checkpoint recovery, upload storage, RAG chunking, and gateway TLS rotation alongside general platform tasks. Select any metric or query below to inspect how it works.
        </p>
      </div>

      <div className={styles.grid}>
        <button
          type="button"
          className={`${styles.metric} ${selectedMetric === 'chunks' ? styles.metricActive : ''}`}
          onClick={() => setSelectedMetric('chunks')}
        >
          <span className={styles.value}>{report.chunks}</span>
          <span className={styles.label}>Indexed H2 Sections</span>
        </button>

        <button
          type="button"
          className={`${styles.metric} ${selectedMetric === 'hitAt3' ? styles.metricActive : ''}`}
          onClick={() => setSelectedMetric('hitAt3')}
        >
          <span className={styles.value}>{report.hitAt3}%</span>
          <span className={styles.label}>Hit@3 ({report.queries} queries)</span>
        </button>

        <button
          type="button"
          className={`${styles.metric} ${selectedMetric === 'mrr' ? styles.metricActive : ''}`}
          onClick={() => setSelectedMetric('mrr')}
        >
          <span className={styles.value}>{Number(report.mrr).toFixed(2)}</span>
          <span className={styles.label}>Mean Reciprocal Rank</span>
        </button>
      </div>

      <div className={styles.inspector}>
        <p className={styles.note}>{METRIC_NOTES[selectedMetric]}</p>

        {cases.length > 0 ? (
          <div className={styles.caseBlock}>
            <div className={styles.caseTabs} role="tablist" aria-label="Evaluated test queries">
              {cases.map((entry, idx) => (
                <button
                  key={entry.query}
                  type="button"
                  role="tab"
                  aria-selected={idx === selectedCase}
                  className={`${styles.caseTab} ${idx === selectedCase ? styles.caseTabActive : ''}`}
                  onClick={() => setSelectedCase(idx)}
                >
                  {`Query ${idx + 1} (rank ${entry.rank || 'MISS'})`}
                </button>
              ))}
            </div>

            {activeCase ? (
              <div className={styles.caseDetail}>
                <p className={styles.queryLine}>
                  <strong>Query:</strong> {activeCase.query}
                </p>
                <p className={styles.resultLine}>
                  <strong>Matched section:</strong> {activeCase.matchedHeading} (
                  <code>{activeCase.expectedPath}</code>)
                </p>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
