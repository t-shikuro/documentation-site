/**
 * DocItem/Content/index.js (Swizzled Wrapper)
 * Wraps Docusaurus's default doc content view to render:
 * - Diátaxis / user-intent mode badge from frontmatter (`doc_type`)
 * - Developer & AI quick-action toolbar (`Copy as Markdown`, `Copy AI Prompt`, `llms.txt`)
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

    // embeds the raw Markdown of the current page inside the prompt alongside the llms.txt index URL and ensure index routes serve clean Markdown rather hitting the DOM fallback.
      const fetchPageMarkdown = async () => {
    const candidates = [rawMdUrl, `${cleanPermalink}/index.md`];
    for (const url of candidates) {
      const res = await fetch(url);
      if (res.ok) {
        const text = await res.text();
        if (!text.trimStart().startsWith('<!DOCTYPE') && !text.trimStart().startsWith('<html')) {
          return text.trim();
        }
      }
    }
    const domText = document.querySelector('.theme-doc-markdown')?.innerText || '';
    return `# ${metadata.title}\n\n${domText}`.trim();
  };

  const handleCopyPrompt = async () => {
    try {
      const pageMd = await fetchPageMarkdown();
      const promptText = [
        `You are a technical assistant for ShinCore Technologies.`,
        `Full documentation index: ${window.location.origin}${llmsTxtUrl}`,
        `Full RAG corpus: ${window.location.origin}${llmsFullUrl}`,
        `Current page (${window.location.href}):`,
        ``,
        `---`,
        pageMd,
        `---`,
        ``,
        `Answer my questions using the ShinCore documentation above and cite specific commands, flags, or policy IDs.`,
      ].join('\n');

      await navigator.clipboard.writeText(promptText);
      setCopiedPrompt(true);
      if (typeof window !== 'undefined' && window.goatcounter?.count) {
        window.goatcounter.count({
          path: `copy-ai-prompt:${metadata.id}`,
          title: 'Copy AI Prompt',
          event: true,
        });
      }
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch (err) {
      console.error('Failed to copy AI prompt:', err);
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      const mdText = await fetchPageMarkdown();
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
            className={`doc-action-btn ${copiedMd ? 'doc-action-btn--copied' : ''}`}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            {copiedMd ? 'Copied Markdown' : 'Copy as Markdown'}
          </button>

          <button
            type="button"
            onClick={handleCopyPrompt}
            className={`doc-action-btn ${copiedPrompt ? 'doc-action-btn--copied' : ''}`}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" />
            </svg>
            {copiedPrompt ? 'Copied AI Prompt' : 'Copy AI Prompt'}
          </button>

          <a
            href={llmsTxtUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="doc-action-btn"
          >
            llms.txt ↗
          </a>
        </div>
      </div>

      <JourneyStepper position="top" />
      <Content {...props} />
      <JourneyStepper position="bottom" />
    </>
  );
}

