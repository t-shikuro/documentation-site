/**
 * DocItem/Footer/index.js (Swizzled Wrapper)
 * Appends a lightweight page-level helpfulness widget ("Was this page helpful?")
 * above Docusaurus's default doc footer, logging Yes/No events with page IDs to GoatCounter.
 */
import React, { useState } from 'react';
import Footer from '@theme-original/DocItem/Footer';
import { useDoc } from '@docusaurus/plugin-content-docs/client';

export default function FooterWrapper(props) {
  const { metadata } = useDoc();
  const [vote, setVote] = useState(null);

  const handleFeedback = (choice) => {
    setVote(choice);
    if (typeof window !== 'undefined' && window.goatcounter?.count) {
      window.goatcounter.count({
        path: `doc-helpful-${choice}:${metadata.id}`,
        title: `Doc Helpful (${choice})`,
        event: true,
      });
    }
  };

  return (
    <>
      <div
        style={{
          marginTop: '2.25rem',
          padding: '0.9rem 1.25rem',
          borderRadius: '10px',
          border: '1px solid rgba(45, 212, 191, 0.25)',
          backgroundColor: 'rgba(15, 108, 125, 0.05)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>
          {vote
            ? 'Thanks for the feedback — logged to documentation telemetry.'
            : 'Was this page helpful?'}
        </span>

        {!vote && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => handleFeedback('yes')}
              style={{
                padding: '0.3rem 0.85rem',
                borderRadius: '6px',
                border: '1px solid rgba(45, 212, 191, 0.45)',
                backgroundColor: 'rgba(45, 212, 191, 0.12)',
                color: 'inherit',
                fontWeight: 600,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              👍 Yes
            </button>
            <button
              type="button"
              onClick={() => handleFeedback('no')}
              style={{
                padding: '0.3rem 0.85rem',
                borderRadius: '6px',
                border: '1px solid rgba(148, 163, 184, 0.3)',
                backgroundColor: 'transparent',
                color: 'inherit',
                fontWeight: 600,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              👎 No
            </button>
          </div>
        )}
      </div>

      <Footer {...props} />
    </>
  );
}
