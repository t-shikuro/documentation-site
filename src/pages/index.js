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
            Enterprise Information Security &amp; Technical Documentation
          </p>

          <p className={styles.heroDescription}>
            ShinCore is a simulated enterprise environment showcasing content strategy, user-intent information architecture, taxonomy, and Docs-as-Code publishing workflows. Combining SEO discoverability, usability metrics, AI-assisted content development, and automated CI/CD governance, this site demonstrates how structured content streamlines engineering workflows and drives measurable operational impact.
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
            Explore six core domains demonstrating user-intent taxonomy, live API sandboxes,
            incident runbooks, AI/RAG retrieval standards, and automated Docs-as-Code pipelines.
          </p>
        </div>

        <div className="docs-card-grid">
          <Link
            to="/docs/operational-workflows"
            className="docs-card docs-featured-card docs-fade-in"
          >
            <h3>Operational Workflow Documentation</h3>
            <p>
              Standardized incident triage runbooks, Mermaid escalation flowcharts, and repeatable
              team handoffs structured to reduce MTTR and support escalations.
            </p>
          </Link>

          <Link
            to="/docs/how-to-guides"
            className="docs-card docs-featured-card docs-fade-in"
          >
            <h3>Docs-as-Code &amp; Tool Guidance</h3>
            <p>
              Task-based developer tutorials, CLI walkthroughs, and editorial refactoring case
              studies integrated into containerized Git and CI/CD publishing workflows.
            </p>
          </Link>

          <Link
            to="/docs/security-governance/content-strategy-and-metrics"
            className="docs-card docs-featured-card docs-fade-in"
          >
            <h3>Content Strategy &amp; Metrics</h3>
            <p>
              User-intent information architecture, taxonomy, technical SEO standards, and
              usability KPIs tracking search findability, ticket deflection, and content freshness.
            </p>
          </Link>

          <Link
            to="/docs/security-governance"
            className="docs-card docs-featured-card docs-fade-in"
          >
            <h3>AI Governance &amp; Security Policies</h3>
            <p>
              "Enterprise RAG chunking standards, build-time llms.txt / llms-full.txt AI corpora, and
               NIST SP 800-53 / 800-63B security policies backed by automated CI validation gates."
            </p>
          </Link>

          <Link
            to="/release-notes"
            className="docs-card docs-featured-card docs-fade-in"
          >
            <h3>Single-Source Publishing Workflows</h3>
            <p>
              Automated YAML release-note pipelines (<code>yaml-loader</code>), Python link-validation
              CLIs, and CI-compiled Markdown-to-PDF resume generation.
            </p>
          </Link>

          <Link
            to="/docs/reference"
            className="docs-card docs-featured-card docs-fade-in"
          >
            <h3>Reference, APIs &amp; Controlled Vocabulary</h3>
            <p>
              OpenAPI 3.1 REST API references, searchable JSON enterprise glossary, CLI flag
              lookups, and Vale-enforced style guides for editorial and translation consistency.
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
      description="Enterprise Information Security, Content Strategy & Docs-as-Code Portfolio"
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