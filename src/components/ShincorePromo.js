import React, { useState, useEffect } from 'react';
import styles from './ShincorePromo.module.css';

const SCENES = [
  {
    kicker: 'Enterprise Systems & Technical Documentation',
    headline: 'ShinCore Technologies',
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
    code: '$ python3 scripts/validate_docs.py && npm run build:resume\n✓ Structural Validation Passed (0 broken links) | PDF Compiled',
  },
  {
    kicker: 'Developer & Visual Systems',
    headline: 'Multi-Language APIs & Mermaid Diagrams',
    subtext:
      'Interactive cURL, Python, and JavaScript endpoint references paired with version-controlled architecture, sequence, and incident escalation flowcharts.',
    code: '$ curl -s https://shincore.internal | jq \'.status\'\n→ "200 OK (TLS 1.3 | OAuth 2.0 Bearer Verified)"',
  },
  {
    kicker: 'Explore the Portfolio',
    headline: 'Built for Clarity at Enterprise Scale',
    subtext:
      'Browse the six documentation domains below to inspect operational runbooks, REST API references, governance policies, and content strategy briefs.',
    code: '→ Ready: Select any documentation domain below to inspect samples.',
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