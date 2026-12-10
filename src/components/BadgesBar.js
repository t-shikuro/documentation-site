import React from 'react';

const PILLARS = [
  'Docs-as-Code',
  'Docusaurus v3',
  'React & MDX',
  'YAML & JSON Pipelines',
  'Vale Style Linting',
  'Technical Editing',
  'API Playground',
  'llms.txt & RAG Ready',
  'Docker & GitHub Actions',
  'Information Architecture',
];

export default function BadgesBar() {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '0.6rem',
        padding: '0.85rem 1rem',
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
        borderBottom: '1px solid rgba(56, 189, 248, 0.2)',
      }}
      aria-label="Core technologies and documentation standards"
    >
      {PILLARS.map((item) => (
        <span
          key={item}
          style={{
            fontSize: '0.78rem',
            fontWeight: 600,
            letterSpacing: '0.03em',
            padding: '0.3rem 0.85rem',
            borderRadius: '9999px',
            backgroundColor: 'rgba(56, 189, 248, 0.1)',
            color: '#e2e8f0',
            border: '1px solid rgba(56, 189, 248, 0.35)',
            whiteSpace: 'nowrap',
          }}
        >
          {item}
        </span>
      ))}
    </div>
  );
}
