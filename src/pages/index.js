import clsx from 'clsx';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import ShincorePromo from '@site/src/components/ShincorePromo';
import BadgesBar from '@site/src/components/BadgesBar';
import styles from './index.module.css';

function HomepageHeader() {
  const { siteConfig } = useDocusaurusContext();

  return (
    <header className={styles.heroBanner}>
      <div className={clsx('container', styles.heroContainer)}>
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>
            Ted Shin's Documentation Portfolio
          </p>

          <Heading as="h1" className={styles.heroTitle}>
            {siteConfig.title}
          </Heading>

          <p className={styles.heroSubtitle}>
            Enterprise Information Security & Technical Documentation
          </p>

          <p className={styles.heroDescription}>
            ShinCore is a fictional enterprise environment created to showcase technical writing and information architecture. Focused on improving user experience through clear, easily findable documentation built with a Docs-as-Code approach, this site demonstrates how structured content streamlines business processes and drives lasting operational impact.
          </p>

          <div className={styles.heroLinks}>
            <Link className={styles.primaryButton} to="/docs/">
              View Documentation
            </Link>

            <a
  className={styles.secondaryButton || styles.primaryButton}
  href={useBaseUrl('https://github.com/t-shikuro/documentation-site')}
  target="_blank"
  rel="noopener noreferrer"
  style={{
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0.75rem 1.75rem',
    borderRadius: '9999px',
    border: '2px solid #ffffff',
    color: '#ffffff',
    fontWeight: 600,
    textDecoration: 'none',
  }}
>
  View on Github
</a>

          </div>
        </div>

        <img
          src={require('/static/img/raw-logo.png').default}
          alt="Cybersecurity documentation portfolio hero graphic"
          className={styles.heroImage}
        />
      </div>
    </header>
  );
}

function PortfolioOverview() {
  return (
    <section className={styles.section}>
      <div className="container">
        <div className={styles.pageHeader}>
          <Heading as="h2">Documentation in Practice</Heading>
          <p>
            This portfolio highlights documentation samples supporting security,
            operational workflows, support and systems documentation, and user guides.
          </p>
        </div>

        <div className="docs-card-grid">
          <Link
            to="/docs/category/operational-workflows"
            className="docs-card docs-featured-card docs-fade-in"
          >
            <h3>Operational Workflow Documentation</h3>
            <p>
              Workflow documentation samples showing how repeatable tasks, handoffs,
              and process steps can be structured for team execution and operational consistency.
            </p>
          </Link>

          <Link
            to="/docs/category/how-to-guides"
            className="docs-card docs-featured-card docs-fade-in"
          >
            <h3>Technical Tool Guidance</h3>
            <p>
              Task-based guidance for technical tools, including installation, command usage,
              practical examples, accessibility considerations, and troubleshooting support.
            </p>
          </Link>

          <Link
            to="/docs/Operational Workflows/incident-triage-escalation-runbook"
            className="docs-card docs-featured-card docs-fade-in"
          >
            <h3>Security Assessment and Response</h3>
            <p>
              Cybersecurity-focused samples covering assessment, incident analysis,
              investigative planning, response activities, and security operations documentation.
            </p>
          </Link>

          <Link
            to="/docs/category/security-governance"
            className="docs-card docs-featured-card docs-fade-in"
          >
            <h3>Systems and Security Documentation</h3>
            <p>
              Policy, technical report, and systems documentation samples supporting
              governance, security communication, and technical decision-making.
            </p>
          </Link>

          <Link
            to="/release-notes"
            className="docs-card docs-featured-card docs-fade-in"
          >
            <h3>Structured Release Notes</h3>
            <p>
              Docs-as-code changelog samples demonstrating how structured YAML release data
              can be parsed and rendered automatically into versioned, user-facing release notes.
            </p>
          </Link>
          <Link
            to="/docs/category/reference"
            className="docs-card docs-featured-card docs-fade-in"
          >
            <h3>Reference &amp; Standards</h3>
            <p>
              Searchable enterprise glossary, documentation style guide, controlled vocabulary,
              and CLI flag references designed for quick lookup and editorial consistency.
           </p>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { siteConfig } = useDocusaurusContext();
  return (
    <Layout
      title={siteConfig.title}
      description="Enterprise Information Security & Technical Documentation Portfolio"
    >
      <BadgesBar />
      <HomepageHeader />
      <main>
        <ShincorePromo />
        <PortfolioOverview />
      </main>
    </Layout>
  );
}
