import React, { useState, useEffect } from 'react';
import styles from './ShincorePromo.module.css';

const SCENES = [
  {
    kicker: 'Enterprise Information Security & Technical Documentation',
    headline: 'ShinCore',
    subtext:
      'ShinCore is a fictional enterprise environment created to showcase technical writing and information architecture. Focused on enhancing the user experience through clear, easily findable documentation built with a Docs-as-Code approach, this site demonstrates how structured content improves business processes and can make a lasting impact.',
    code: '$ shincore-cli status --env=enterprise\n✓ Information Architecture & Docs-as-Code Pipelines: ACTIVE',
  },
  {
    kicker: 'Security & Incident Response',
    headline: 'Standardized Playbooks Under Pressure',
    subtext:
      'From zero-trust access audits to step-by-step incident triage, every ShinCore workflow is documented for clarity, repeatability, and rapid execution.',
    code: '$ shincore-sec audit --policy=zero-trust\n✓ 142 endpoints verified | 0 drift anomalies detected',
  },
  {
    kicker: 'Docs-as-Code Architecture',
    headline: 'Structured Content, Automated Delivery',
    subtext:
      'Versioned YAML release logs, reusable MDX components, and containerized builds keep engineering and end-user documentation continuously synchronized.',
    code: '$ docker compose up --build docs-portal\n✓ Parsed releases.yaml -> Rendered /release-notes',
  },
  {
    kicker: 'Explore the Portfolio',
    headline: 'Built for Clarity at Enterprise Scale',
    subtext:
      'Browse the documentation samples below to see how ShinCore turns complex systems into actionable human guidance.',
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
        <span>ShinCore — Enterprise Information Security & Technical Documentation</span>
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
