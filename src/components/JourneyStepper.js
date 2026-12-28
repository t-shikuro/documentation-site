/**
 * JourneyStepper.js
 * Persistent multi-step progress tracker rendered at the top and bottom of docs pages
 * when a reader enters via a role-based onboarding journey, preserving step state across navigation.
 */
import React, { useEffect, useState } from 'react';
import Link from '@docusaurus/Link';
import { useLocation } from '@docusaurus/router';
import { JOURNEYS, TRACK_KEYS } from '@site/src/data/onboardingJourneys';

const STORAGE_KEY = 'shincore_completed_journeys';

function readCompleted() {
  if (typeof window === 'undefined') {
    return {};
  }
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

export default function JourneyStepper({ position = 'top' }) {
  const location = useLocation();
  const [completedMap, setCompletedMap] = useState({});

  const normalize = (p) => p.replace(/\/documentation-site/, '').replace(/\/$/, '');
  const currentPath = normalize(location.pathname);

  const params = new URLSearchParams(location.search);
  const requestedTrack = params.get('track');

  // Match explicit ?track= param first, otherwise fall back to first track containing this URL
  let matchedKey =
    requestedTrack && JOURNEYS[requestedTrack] ? requestedTrack : null;

  if (!matchedKey) {
    matchedKey = TRACK_KEYS.find((k) =>
      JOURNEYS[k].steps.some((s) => normalize(s.to) === currentPath)
    );
  }

  useEffect(() => {
    setCompletedMap(readCompleted());
  }, [matchedKey]);

  if (!matchedKey) return null;

  const track = JOURNEYS[matchedKey];
  const currentIndex = track.steps.findIndex((s) => normalize(s.to) === currentPath);
  if (currentIndex === -1) return null;

  const nextStep = track.steps[currentIndex + 1] || null;
  const prevStep = currentIndex > 0 ? track.steps[currentIndex - 1] : null;
  const isLastStep = currentIndex === track.steps.length - 1;
  const isTrackCompleted = Boolean(completedMap[matchedKey]);

  function toggleComplete() {
    const next = { ...readCompleted(), [matchedKey]: !isTrackCompleted };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setCompletedMap(next);
  }

  return (
    <nav
      aria-label="Guided onboarding progress"
      style={{
        background: '#111827',
        border: '1px solid rgba(45, 212, 191, 0.25)',
        borderRadius: '12px',
        padding: '0.85rem 1.1rem',
        marginTop: position === 'bottom' ? '2rem' : '0',
        marginBottom: position === 'top' ? '1.25rem' : '0',
      }}
    >
      {/* Top Row: Track Name + Step Counter */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem',
          marginBottom: '0.65rem',
        }}
      >
        <span
          style={{
            fontSize: '0.74rem',
            fontWeight: 700,
            letterSpacing: '0.07em',
            color: '#2dd4bf',
            textTransform: 'uppercase',
          }}
        >
          {track.tabLabel} Journey · Step {currentIndex + 1} of {track.steps.length}
        </span>

        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
          {prevStep && (
            <Link
              to={`${prevStep.to}?track=${matchedKey}`}
              style={{ fontSize: '0.8rem', color: '#94a3b8', textDecoration: 'none' }}
            >
              ← Prev
            </Link>
          )}
          {nextStep ? (
            <Link
              to={`${nextStep.to}?track=${matchedKey}`}
              style={{
                fontSize: '0.82rem',
                fontWeight: 700,
                color: '#0f172a',
                background: 'linear-gradient(135deg, #2dd4bf 0%, #38bdf8 100%)',
                padding: '3px 12px',
                borderRadius: '6px',
                textDecoration: 'none',
              }}
            >
              Next: Step {nextStep.step} ({nextStep.title}) →
            </Link>
          ) : (
            <Link
              to="/"
              style={{
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#2dd4bf',
                textDecoration: 'none',
              }}
            >
              All Paths ↗
            </Link>
          )}
        </div>
      </div>

      {/* Step Pills Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '0.5rem',
        }}
      >
        {track.steps.map((s, idx) => {
          const isCurrent = idx === currentIndex;
          const isCompleted = idx < currentIndex || isTrackCompleted;
          return (
            <Link
              key={s.step}
              to={`${s.to}?track=${matchedKey}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.4rem 0.65rem',
                borderRadius: '8px',
                fontSize: '0.8rem',
                textDecoration: 'none',
                background: isCurrent
                  ? 'rgba(45, 212, 191, 0.16)'
                  : 'rgba(15, 23, 42, 0.65)',
                border: isCurrent
                  ? '1px solid rgba(45, 212, 191, 0.5)'
                  : '1px solid rgba(255, 255, 255, 0.06)',
                color: isCurrent ? '#f8fafc' : '#94a3b8',
                fontWeight: isCurrent ? 700 : 500,
              }}
            >
              <span
                style={{
                  color: isCurrent || isCompleted ? '#2dd4bf' : '#64748b',
                  fontWeight: 800,
                  fontSize: '0.74rem',
                }}
              >
                {isCompleted ? '✓' : s.step}
              </span>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {s.title}
              </span>
            </Link>
          );
        })}
      </div>

      {isLastStep ? (
        <div
          style={{
            marginTop: '0.65rem',
            paddingTop: '0.65rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
            fontSize: '0.8rem',
            color: '#e2e8f0',
          }}
        >
          <span>
            <strong>Final step reached.</strong> Done when: {track.exitCheck}
          </span>
          <button
            type="button"
            onClick={toggleComplete}
            style={{
              borderRadius: '999px',
              border: '1px solid rgba(45, 212, 191, 0.55)',
              background: isTrackCompleted ? '#2dd4bf' : 'rgba(45, 212, 191, 0.14)',
              color: isTrackCompleted ? '#0f172a' : '#2dd4bf',
              fontWeight: 700,
              fontSize: '0.75rem',
              padding: '0.28rem 0.75rem',
              cursor: 'pointer',
            }}
          >
            {isTrackCompleted ? 'Completed' : 'Mark journey complete'}
          </button>
        </div>
      ) : null}
    </nav>
  );
}
