import clsx from 'clsx';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
// import ShincorePromo from '@site/src/components/ShincorePromo';
import BadgesBar from '@site/src/components/BadgesBar';
import OnboardingJourneys from '@site/src/components/OnboardingJourneys';
import DocsDiffViewer from '@site/src/components/DocsDiffViewer';
import RetrievalScorecard from '@site/src/components/RetrievalScorecard';
import styles from './index.module.css';

function HomepageHeader() {
  const { siteConfig } = useDocusaurusContext();

  return (
    <header className={styles.heroBanner}>
      <div className={clsx('container', styles.heroContainer)}>
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>
            TED SHIN, SENIOR TECHNICAL WRITER
          </p>

          <Heading as="h1" className={styles.heroTitle}>
            Technical Writing &amp; Docs-as-Code Portfolio
          </Heading>

          <p className={styles.heroSubtitle}>
            User-intent information architecture, developer onboarding, and operational runbooks
          </p>

          <p className={styles.heroDescription}>
            Because prior production work sits in classified environments, all guides, OpenAPI 3.1 sandboxes, editorial diffs, and <code>llms.txt</code> corpora use ShinCore Technologies as a simulated enterprise platform.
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
              View on GitHub
            </a>
          </div>
        </div>

        <img
          src={require('/static/img/raw-logo.png').default}
          alt="ShinCore enterprise platform documentation hero graphic"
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
            Explore six core domains demonstrating developer onboarding, distributed simulation
            workflows, live API sandboxes, AI/RAG retrieval standards, and automated Docs-as-Code pipelines.
          </p>
        </div>

        <div className="docs-card-grid">
          <Link
            to="/docs/operational-workflows"
            className="docs-card docs-featured-card docs-fade-in"
          >
            <h3>Operational &amp; Simulation Workflows</h3>
            <p>
              Distributed Modeling &amp; Simulation batch guides, multi-tenant JupyterHub GPU workspace
              runbooks, and incident triage playbooks structured to reduce MTTR.
            </p>
          </Link>

          <Link
            to="/docs/how-to-guides"
            className="docs-card docs-featured-card docs-fade-in"
          >
            <h3>Developer &amp; Modeler Onboarding</h3>
            <p>
              Task-based Kubernetes microservice deployment guides, modeler CLI manuals, and
              containerized Docs-as-Code tutorials integrated into Git CI/CD workflows.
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
            <h3>AI / RAG Readiness &amp; Governance</h3>
            <p>
              Semantic H2/H3 chunking standards, build-time <code>llms.txt</code> / <code>llms-full.txt</code> AI corpora, and
              CI-enforced AI agent evals, guardrails, and enterprise security policies.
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
              OpenAPI 3.1 REST API references, interactive API Playground, searchable JSON glossary,
              and Vale-enforced style guides for editorial consistency.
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
      description="Cloud-Native Platform, AI Infrastructure, Modeling & Simulation, and Docs-as-Code Portfolio"
    >
      <BadgesBar />
      <HomepageHeader />
      <main>
        {/* <ShincorePromo /> */}
        <OnboardingJourneys />
        <div className="container">
          <DocsDiffViewer />
          <RetrievalScorecard />
        </div>
        <PortfolioOverview />
      </main>
    </Layout>
  );
}
