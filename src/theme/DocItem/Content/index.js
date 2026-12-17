/**
 * DocItem/Content/index.js (Swizzled Wrapper)
 * Wraps Docusaurus's default doc content view to render:
 * - Diátaxis / user-intent mode badge from frontmatter (`doc_type`)
 * - Developer & AI quick-action toolbar (`Copy as Markdown`, `Raw .md`, `Copy AI Prompt`, `llms.txt`, `llms-full.txt`)
 * - Top and bottom role-based `<JourneyStepper />` navigation bars
 */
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
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);
  const llmsTxtUrl = useBaseUrl('/llms.txt');
  const llmsFullUrl = useBaseUrl('/llms-full.txt');
  const { frontMatter, metadata } = useDoc();

  // Compute raw .md route matching export-agent-formats.js
  const cleanPermalink = metadata.permalink.replace(/\/$/, '');
  const rawMdUrl = `${cleanPermalink}.md`;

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
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const handleCopyMarkdown = async () => {
    try {
      const res = await fetch(rawMdUrl);
      const mdText = res.ok
        ? await res.text()
        : `# ${metadata.title}\n\n${document.querySelector('.theme-doc-markdown')?.innerText || ''}`;

      await navigator.clipboard.writeText(mdText);
      setCopiedMd(true);
      if (typeof window !== 'undefined' && window.goatcounter?.count) {
        window.goatcounter.count({
          path: `copy-markdown:${metadata.id}`,
          title: 'Copy as Markdown',
          event: true,
        });
      }
      setTimeout(() => setCopiedMd(false), 2000);
    } catch (err) {
      console.error('Failed to copy markdown:', err);
    }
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
            gap: '0.45rem',
          }}
        >
          <button
            type="button"
            onClick={handleCopyMarkdown}
            style={{
              background: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              color: '#38bdf8',
              borderRadius: '6px',
              padding: '2px 10px',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            {copiedMd ? '✓ Copied Markdown' : 'Copy as Markdown'}
          </button>

          <a
            href={rawMdUrl}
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
            Raw .md ↗
          </a>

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
            {copiedPrompt ? '✓ Copied AI Prompt' : 'Copy AI Prompt'}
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
