import React, { useState } from 'react';
import Content from '@theme-original/DocItem/Content';
import useBaseUrl from '@docusaurus/useBaseUrl';
import JourneyStepper from '@site/src/components/JourneyStepper';

export default function ContentWrapper(props) {
  const [copied, setCopied] = useState(false);
  const llmsTxtUrl = useBaseUrl('/llms.txt');
  const llmsFullUrl = useBaseUrl('/llms-full.txt');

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
          justifyContent: 'flex-end',
          gap: '0.5rem',
          marginBottom: '0.75rem',
          fontSize: '0.78rem',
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

      <JourneyStepper position="top" />
      <Content {...props} />
      <JourneyStepper position="bottom" />
    </>
  );
}
