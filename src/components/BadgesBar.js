import React from 'react';

const PILLARS = [
  { label: 'Docs-as-Code', highlight: false },
  { label: 'Docusaurus v3', highlight: false },
  { label: 'React & MDX', highlight: false },
  { label: 'YAML & JSON Pipelines', highlight: false },
  { label: 'Vale Style Linting', highlight: false },
  { label: 'API Playground', highlight: true },
  { label: 'llms.txt & RAG Ready', highlight: true },
  { label: 'AI Agent Evals & Guardrails', highlight: true },
  { label: 'Kubernetes Operator & JupyterHub', highlight: true },
  { label: 'Modeling & Simulation', highlight: true },
  { label: 'Docker & GitHub Actions', highlight: false },
  { label: 'Information Architecture', highlight: false },
];

export default function BadgesBar() {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '0.45rem',
        padding: '0.75rem 1rem',
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
        borderBottom: '1px solid rgba(56, 189, 248, 0.2)',
      }}
      aria-label="Core technologies and documentation standards"
    >
      {PILLARS.map(({ label, highlight }) => (
        <span
          key={label}
          style={{
            fontSize: '0.74rem',
            fontWeight: 600,
            letterSpacing: '0.02em',
            padding: '0.25rem 0.62rem',
            borderRadius: '9999px',
            backgroundColor: highlight
              ? 'rgba(45, 212, 191, 0.14)'
              : 'rgba(56, 189, 248, 0.08)',
            color: highlight ? '#99f6e4' : '#e2e8f0',
            border: highlight
              ? '1px solid rgba(45, 212, 191, 0.5)'
              : '1px solid rgba(56, 189, 248, 0.3)',
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </span>
      ))}
    </div>
  );
}
