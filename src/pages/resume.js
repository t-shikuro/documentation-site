import React from 'react';
import Layout from '@theme/Layout';
import useBaseUrl from '@docusaurus/useBaseUrl';
import ResumeContent from '@site/src/data/resume.md';

export default function ResumePage() {
  const pdfUrl = useBaseUrl('/resume/Ted_Shin_Resume.pdf');

  return (
    <Layout
      title="Resume | Ted Shin"
      description="Cleared Senior Technical Writer — Docs-as-Code, REST APIs, and Cloud-Native Platforms"
    >
      <main className="container margin-vert--lg" style={{ maxWidth: '880px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1.5rem',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--ifm-color-emphasis-200)',
          }}
        >
          <span style={{ fontSize: '0.9rem', color: 'var(--ifm-color-emphasis-700)' }}>
            Single-sourced from Markdown &amp; auto-compiled via CI/CD
          </span>
          <a
            className="button button--primary"
            href={pdfUrl}
            download="Ted_Shin_Resume.pdf"
          >
            Download PDF Resume
          </a>
        </div>

        <article className="markdown">
          <ResumeContent />
        </article>
      </main>
    </Layout>
  );
}