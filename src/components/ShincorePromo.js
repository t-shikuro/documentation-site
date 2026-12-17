/**
 * ShincorePromo.js
 * Interactive 5-scene terminal showcase cycling through ShinCore's core architecture,
 * Vale CI linting, Python CLI checks, API sandbox, and AI corpus generation.
 */
import React, { useState, useEffect } from 'react';
import styles from './ShincorePromo.module.css';

const SCENES = [
  {
    kicker: 'Enterprise Systems & Technical Documentation',
    headline: 'Interactive Architecture Tour',
    subtext:
      'A simulated enterprise environment showcasing user-intent information architecture, structured content, and Docs-as-Code engineering. Every guide, runbook, and reference is built to streamline complex workflows and reduce cognitive load.',
    code: '$ shincore-cli status --env=enterprise\n✓ Information Architecture & Docs-as-Code Pipelines: ACTIVE',
  },
  {
    kicker: 'Automated Editorial Governance',
    headline: 'Style & Vocabulary Enforced in CI/CD',
    subtext:
      'Every pull request runs Vale prose linting in GitHub Actions to enforce active voice, controlled vocabulary, and domain terminology automatically before deployment.',
    code: '$ vale docs/ --minAlertLevel=error\n✓ 0 errors across documentation suite (ShinCore.ControlledVocabulary)',
  },
  {
    kicker: 'Docs-as-Code CLI Automation',
    headline: 'Python Link Validation & Single-Source Builds',
    subtext:
      'Zero-dependency Python CLI utilities validate YAML frontmatter and internal anchors on every build while compiling single-source Markdown into a print-ready PDF resume.',
    code: '$ python3 scripts/validate_docs.py --docs-dir docs && npm run build:resume\n✓ Structural Validation Passed (0 broken links) | PDF Compiled',
  },
  {
    kicker: 'Interactive OpenAPI 3.1 & AI/RAG Readiness',
    headline: 'Live API Sandbox & Machine-Readable Corpora',
    subtext:
      'Test live REST endpoints in the browser via our OpenAPI 3.1 API Playground, or ingest stripped-Markdown /llms.txt and /llms-full.txt corpora built automatically for AI coding agents.',
    code: '$ node scripts/generate-llms-txt.js\n✓ Generated static/llms.txt & static/llms-full.txt (42 documents)',
  },
  {
    kicker: 'Explore the Portfolio',
    headline: 'Built for Clarity at Enterprise Scale',
    subtext:
      'Choose a role-based onboarding path or browse the six domains below to inspect Modeling & Simulation manuals, Kubernetes guides, OpenAPI specs, and AI/RAG governance.',
    code: '→ Ready: Select an onboarding journey below or open /api-explorer to test live requests.',
  },
];

export default function ShincorePromo() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setSceneIndex((prev) => (prev + 1) % SCENES.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const current = SCENES[sceneIndex];

  return (
    <div className={styles.promoWrapper} role="region" aria-label="ShinCore Promo Showcase">
      <div className={styles.topBar}>
        <div className={styles.dots}>
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
        </div>
        <span>ShinCore — Enterprise Systems &amp; Technical Documentation</span>
        <span className={styles.badge}>DOCS-AS-CODE</span>
      </div>

      <div key={sceneIndex} className={styles.stage}>
        <div className={styles.kicker}>{current.kicker}</div>
        <h2 className={styles.headline}>{current.headline}</h2>
        <p className={styles.subtext}>{current.subtext}</p>
        <pre className={styles.terminalBox}>
          <code>{current.code}</code>
        </pre>
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.playBtn}
          onClick={() => setIsPlaying((prev) => !prev)}
        >
          {isPlaying ? '❚❚ Pause' : '▶ Play'}
        </button>

        <div className={styles.timeline}>
          {SCENES.map((scene, idx) => (
            <button
              key={scene.headline}
              type="button"
              aria-label={`Jump to scene ${idx + 1}: ${scene.headline}`}
              className={`${styles.segment} ${idx === sceneIndex ? styles.segmentActive : ''}`}
              onClick={() => {
                setSceneIndex(idx);
                setIsPlaying(false);
              }}
            />
          ))}
        </div>

        <span className={styles.timer}>
          0{sceneIndex + 1} / 0{SCENES.length}
        </span>
      </div>
    </div>
  );
}