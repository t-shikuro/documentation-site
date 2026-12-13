import React, { useState } from 'react';
import Content from '@theme-original/DocItem/Content';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import JourneyStepper from '@site/src/components/JourneyStepper';

const DOC_TYPE_STYLES = {
  'how-to-guide': {
    label: 'HOW-TO GUIDE',
    color: '#2dd4bf',
    bg: 'rgba(45, 212, 191, 0.12)',
    border: 'rgba(45, 212, 191, 0.35)',
  },
  'operational-workflow': {
    label: 'OPERATIONAL WORKFLOW',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.12)',
    border: 'rgba(56, 189, 248, 0.35)',
  },
  runbook: {
    label: 'RUNBOOK',
    color: '#fbbf24',
    bg: 'rgba(245, 158, 11, 0.12)',
    border: 'rgba(245, 158, 11, 0.35)',
  },
  troubleshooting: {
    label: 'TROUBLESHOOTING',
    color: '#fb923c',
    bg: 'rgba(251, 146, 60, 0.12)',
    border: 'rgba(251, 146, 60, 0.35)',
  },
  reference: {
    label: 'REFERENCE',
    color: '#a5b4fc',
    bg: 'rgba(129, 140, 248, 0.12)',
    border: 'rgba(129, 140, 248, 0.35)',
  },
  'governance-policy': {
    label: 'GOVERNANCE & EXPLANATION',
    color: '#c084fc',
    bg: 'rgba(192, 132, 252, 0.12)',
    border: 'rgba(192, 132, 252, 0.35)',
  },
  'security-governance': {
    label: 'GOVERNANCE & EXPLANATION',
    color: '#c084fc',
    bg: 'rgba(192, 132, 252, 0.12)',
    border: 'rgba(192, 132, 252, 0.35)',
  },
};

export default function ContentWrapper(props) {
  const [copied, setCopied] = useState(false);
  const llmsTxtUrl = useBaseUrl('/llms.txt');
  const llmsFullUrl = useBaseUrl('/llms-full.txt');
  const { frontMatter } = useDoc();

  const rawType = frontMatter?.doc_type;
  const badgeConfig = rawType
    ? DOC_TYPE_STYLES[rawType] || {
        label: rawType.replace(/-/g, ' ').toUpperCase(),
        color: '#94a3b8',
        bg: 'rgba(148, 163, 184, 0.12)',
        border: 'rgba(148, 163, 184, 0.3)',
      }
    : null;

  const handleCopyPrompt = () => {
    const promptText = `Read the ShinCore documentation corpus at ${window.location.origin}${llmsFullUrl} and answer questions about: ${window.location.href}`;
    navigator.clipboard.writeText(promptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: badgeConfig ? 'space-between' : 'flex-end',
          gap: '0.5rem',
          marginBottom: '0.75rem',
          fontSize: '0.78rem',
        }}
      >
        {badgeConfig && (
          <span
            title="Diátaxis / User-Intent Document Mode"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.07em',
              padding: '2px 9px',
              borderRadius: '6px',
              color: badgeConfig.color,
              background: badgeConfig.bg,
              border: `1px solid ${badgeConfig.border}`,
            }}
          >
            {badgeConfig.label}
          </span>
        )}

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <span style={{ color: 'var(--ifm-color-emphasis-600)', marginRight: '0.25rem' }}>
            AI / RAG Ready:
          </span>
          <button
            type="button"
            onClick={handleCopyPrompt}
            style={{
              background: 'rgba(45, 212, 191, 0.1)',
              border: '1px solid rgba(45, 212, 191, 0.35)',
              color: '#2dd4bf',
              borderRadius: '6px',
              padding: '2px 10px',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            {copied ? '✓ Copied AI Prompt' : 'Copy AI Prompt'}
          </button>
          <a
            href={llmsTxtUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              border: '1px solid var(--ifm-color-emphasis-300)',
              borderRadius: '6px',
              padding: '2px 10px',
              color: 'var(--ifm-color-emphasis-800)',
              textDecoration: 'none',
            }}
          >
            llms.txt ↗
          </a>
          <a
            href={llmsFullUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              border: '1px solid var(--ifm-color-emphasis-300)',
              borderRadius: '6px',
              padding: '2px 10px',
              color: 'var(--ifm-color-emphasis-800)',
              textDecoration: 'none',
            }}
          >
            llms-full.txt ↗
          </a>
        </div>
      </div>

      <JourneyStepper position="top" />
      <Content {...props} />
      <JourneyStepper position="bottom" />
    </>
  );
}
