/**
 * OnboardingJourneys.js
 * Renders the 4-track role-based onboarding selector on the homepage (Modeling & Simulation,
 * Kubernetes, AI/Data Science, SecOps) backed by structured path data in `onboardingJourneys.js`.
 */
import React, { useEffect, useState } from 'react';
import Link from '@docusaurus/Link';
import styles from './OnboardingJourneys.module.css';
import { JOURNEYS, TRACK_KEYS } from '@site/src/data/onboardingJourneys';

const STORAGE_KEY = 'shincore_completed_journeys';

export default function OnboardingJourneys() {
  const [activeTrack, setActiveTrack] = useState('modeler');
  const [completedTracks, setCompletedTracks] = useState({});
  const current = JOURNEYS[activeTrack];

  useEffect(() => {
    try {
      setCompletedTracks(
        JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}')
      );
    } catch {
      setCompletedTracks({});
    }
  }, [activeTrack]);

  const isTrackDone = Boolean(completedTracks[activeTrack]);

  return (
    <section className={styles.journeySection} aria-labelledby="onboarding-journeys-heading">
      <div className="container">
        <div className={styles.headerRow}>
          <div>
            <span className={styles.eyebrow}>GUIDED USER JOURNEYS</span>
            <h2 id="onboarding-journeys-heading" className={styles.heading}>
              Role-Based Onboarding Paths
            </h2>
            <p className={styles.lead}>
              Select your engineering role to follow a curated sequence from initial CLI setup to production workflows.
            </p>
          </div>

          <div className={styles.tabGroup} role="tablist" aria-label="Onboarding role tracks">
            {TRACK_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTrack === key}
                className={`${styles.tabBtn} ${activeTrack === key ? styles.tabBtnActive : ''}`}
                onClick={() => setActiveTrack(key)}
              >
                {JOURNEYS[key].tabLabel}
              </button>
            ))}
          </div>
        </div>

        <div
          className={styles.trackPanel}
          style={{
            '--track-accent': current.accent || '#2dd4bf',
            borderTop: '2px solid var(--track-accent)',
          }}
        >
          <div className={styles.trackMeta}>
            <span>
              <strong>Tool:</strong> {current.primaryTool}
            </span>
            <span>
              <strong>Environment:</strong> {current.environment}
            </span>
            <span>
              <strong>First artifact:</strong> <code>{current.firstArtifact}</code>
            </span>
          </div>

          <div
            className={`${styles.stepsGrid} ${
              current.steps.length === 4 ? styles.stepsGridFour : ''
            }`}
          >
            {current.steps.map((item) => (
              <Link
                key={item.step}
                to={`${item.to}?track=${activeTrack}`}
                className={styles.stepCard}
              >
                <div className={styles.stepTop}>
                  <span className={styles.stepNumber}>STEP {item.step}</span>
                  <span className={styles.stepLabel}>{item.label}</span>
                </div>
                <h4 className={styles.stepTitle}>{item.title}</h4>
                <p className={styles.stepDesc}>{item.desc}</p>
                <span className={styles.stepCta}>{item.cta}</span>
              </Link>
            ))}
          </div>

          <p className={styles.exitCheck}>
            <span className={styles.exitCheckLabel}>
              {isTrackDone ? 'Completed' : 'Done when'}
            </span>
            <span>{current.exitCheck}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
