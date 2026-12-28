import React, { useEffect, useState } from 'react';
import Link from '@docusaurus/Link';
import styles from './ReviewerTourModal.module.css';

const REPO_BLOB = ['https://github.com', 't-shikuro', 'documentation-site', 'blob', 'main'].join('/');

const TOUR_STOPS = [
  {
    step: '01',
    time: '12 sec',
    title: 'Task-Based Information Architecture',
    whatToTry:
      'Switch between the four role tabs in Role-Based Onboarding Paths, open the final step of any track, and select Mark journey complete.',
    behindTheScenes:
      'State persists in localStorage between JourneyStepper and OnboardingJourneys, while docs/ splits content into four user-intent directories with 6-field YAML frontmatter.',
    primaryLabel: 'Jump to Role Paths',
    primaryHref: '#onboarding-journeys-heading',
    sourceLabel: 'Inspect onboardingJourneys.js on GitHub',
    sourceHref: `${REPO_BLOB}/src/data/onboardingJourneys.js`,
  },
  {
    step: '02',
    time: '12 sec',
    title: 'Editorial Judgment on Messy Handoffs',
    whatToTry:
      'Click through the four Post-it tabs in Before-and-After Editorial Samples and toggle the 5 numbered rationale pills under each rewrite.',
    behindTheScenes:
      'Shows how raw engineering handoffs get refactored into active imperative steps, explicit prerequisites, surfaced outage warnings, and Vale-checked vocabulary.',
    primaryLabel: 'Jump to Editorial Samples',
    primaryHref: '#editorial-samples-heading',
    sourceLabel: 'Inspect DocsDiffViewer.js on GitHub',
    sourceHref: `${REPO_BLOB}/src/components/DocsDiffViewer.js`,
  },
  {
    step: '03',
    time: '12 sec',
    title: 'Merge-Request Review on Contributor Drafts',
    whatToTry:
      'Switch across the four paired MR tabs, click Apply suggestion on both inline threads, then click Ready to merge to transition the MR badge to Merged.',
    behindTheScenes:
      'Leaves style checks to Vale in CI so peer review focuses on atomic checkpoint moves, idempotent commit order, status: approved filtering, and dual-node TLS parity.',
    primaryLabel: 'Jump to MR Review',
    primaryHref: '#pr-review-heading',
    sourceLabel: 'Inspect PrReviewShowcase.js on GitHub',
    sourceHref: `${REPO_BLOB}/src/components/PrReviewShowcase.js`,
  },
  {
    step: '04',
    time: '12 sec',
    title: 'Single-Source OpenAPI 3.1 Contract',
    whatToTry:
      'Switch across all four workflow tabs and toggle Reference Docs, curl Example, and How OpenAPI Saved the Release on the right pane.',
    behindTheScenes:
      'Updating one OpenAPI 3.1 schema constraint (such as row_count, object_key, enum [approved], or minItems: 2) keeps docs, curl examples, and release notes aligned.',
    primaryLabel: 'Jump to OpenAPI Spec',
    primaryHref: '#openapi-ssot-heading',
    sourceLabel: 'Inspect OpenApiSourceCard.js on GitHub',
    sourceHref: `${REPO_BLOB}/src/components/OpenApiSourceCard.js`,
  },
  {
    step: '05',
    time: '12 sec',
    title: 'CI-Gated Retrieval & AI Corpus Pipeline',
    whatToTry:
      'Click any metric card or query pill inside CI Documentation Search Scorecard to inspect the exact H2 heading that matched.',
    behindTheScenes:
      'Every build runs scripts/eval_retrieval.py against 236 H2 sections before Docusaurus compiles, failing the pipeline if Hit@3 drops below 100.0%.',
    primaryLabel: 'Jump to Search Scorecard',
    primaryHref: '#retrieval-eval-heading',
    sourceLabel: 'Inspect eval_retrieval.py on GitHub',
    sourceHref: `${REPO_BLOB}/scripts/eval_retrieval.py`,
  },
];

export default function ReviewerTourModal() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const stop = TOUR_STOPS[index];

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(event) {
      if (event.key === 'Escape') setOpen(false);
      if (event.key === 'ArrowRight') {
        setIndex((prev) => (prev + 1) % TOUR_STOPS.length);
      }
      if (event.key === 'ArrowLeft') {
        setIndex((prev) => (prev - 1 + TOUR_STOPS.length) % TOUR_STOPS.length);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  function handleJump() {
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        className={styles.triggerBtn}
        onClick={() => {
          setIndex(0);
          setOpen(true);
        }}
      >
        Take 60-Second Tour
      </button>

      {open ? (
        <div
          className={styles.backdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="reviewer-tour-modal-title"
          onClick={() => setOpen(false)}
        >
          <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
            <div className={styles.topRow}>
              <span className={styles.eyebrow}>
                STOP {stop.step} OF {String(TOUR_STOPS.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className={styles.closeBtn}
                aria-label="Close reviewer tour"
                onClick={() => setOpen(false)}
              >
                Close
              </button>
            </div>

            <h3 id="reviewer-tour-modal-title" className={styles.title}>
              {stop.title}
            </h3>

            <p className={styles.detail}>
              <strong>What to try:</strong> {stop.whatToTry}
            </p>
            <p className={styles.detail}>
              <strong>Under the hood:</strong> {stop.behindTheScenes}
            </p>

            <div className={styles.linksRow}>
              {stop.primaryTo ? (
                <Link
                  to={stop.primaryTo}
                  className={styles.primaryAction}
                  onClick={handleJump}
                >
                  {stop.primaryLabel}
                </Link>
              ) : (
                <a
                  href={stop.primaryHref}
                  className={styles.primaryAction}
                  onClick={handleJump}
                >
                  {stop.primaryLabel}
                </a>
              )}

              <a
                href={stop.sourceHref}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.sourceAction}
              >
                {stop.sourceLabel}
              </a>
            </div>

            <div className={styles.footer}>
              <button
                type="button"
                className={styles.navBtn}
                onClick={() =>
                  setIndex((prev) => (prev - 1 + TOUR_STOPS.length) % TOUR_STOPS.length)
                }
              >
                Previous
              </button>
              <div className={styles.dots}>
                {TOUR_STOPS.map((item, idx) => (
                  <button
                    key={item.step}
                    type="button"
                    aria-label={`Go to tour stop ${idx + 1}`}
                    className={`${styles.dot} ${idx === index ? styles.dotActive : ''}`}
                    onClick={() => setIndex(idx)}
                  />
                ))}
              </div>
              <button
                type="button"
                className={styles.navBtn}
                onClick={() => setIndex((prev) => (prev + 1) % TOUR_STOPS.length)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
