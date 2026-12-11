export const JOURNEYS = {
  modeler: {
    tabLabel: 'Modeling & Simulation',
    badge: 'MODELING & SIMULATION TRACK',
    title: 'New Modeler Onboarding Journey',
    subtitle:
      'Go from local workstation setup to running parallel Monte Carlo batches and analyzing Parquet telemetry in JupyterHub.',
    estimatedTime: '~35 min total path',
    steps: [
      {
        step: '01',
        label: 'Workstation & CLI Setup',
        title: 'Modeler Onboarding Manual',
        desc: 'Install shincore-cli, authenticate via SSO/MFA, scaffold a starter model, and run a local single-seed smoke test.',
        to: '/docs/how-to-guides/modeler-onboarding-quickstart',
        cta: 'Start Manual →',
      },
      {
        step: '02',
        label: 'Distributed Cluster Execution',
        title: 'Scaling Cloud-Native M&S Workloads',
        desc: 'Author deterministic YAML batch manifests, fan out parallel worker pods on Kubernetes, and verify Parquet outputs.',
        to: '/docs/operational-workflows/cloud-native-simulation-workloads',
        cta: 'View Workflow →',
      },
      {
        step: '03',
        label: 'Post-Run Analytics & AI',
        title: 'JupyterHub Compute Workspaces',
        desc: 'Launch CPU/GPU JupyterLab workspaces, persist Conda environments, and aggregate simulation outputs at scale.',
        to: '/docs/operational-workflows/jupyterhub/jupyterhub-user-quickstart-faq',
        cta: 'Launch Workspace Guide →',
      },
    ],
  },
  developer: {
    tabLabel: 'Kubernetes Microservices',
    badge: 'PLATFORM & DEVEX TRACK',
    title: 'Kubernetes Microservice Onboarding Journey',
    subtitle:
      'Bootstrap a containerized microservice, configure Helm resource quotas, and deploy via GitLab CI/CD and ArgoCD.',
    estimatedTime: '~30 min total path',
    steps: [
      {
        step: '01',
        label: 'Service Scaffold & GitOps',
        title: 'Kubernetes Microservice Onboarding',
        desc: 'Generate a compliant service repo, configure Helm probes and memory limits, and deploy to staging via GitLab MR.',
        to: '/docs/how-to-guides/kubernetes-microservice-onboarding',
        cta: 'Deploy First Service →',
      },
      {
        step: '02',
        label: 'Local Docs-as-Code Workflow',
        title: 'Local Contributor Tutorial',
        desc: 'Run containerized Docusaurus builds, validate YAML frontmatter, and pass automated Vale prose gates before merging.',
        to: '/docs/how-to-guides/getting-started-docs-as-code-docker',
        cta: 'Setup Local Env →',
      },
      {
        step: '03',
        label: 'API Integration & Testing',
        title: 'Interactive OpenAPI 3.1 Playground',
        desc: 'Inspect request/response schemas and test live REST telemetry endpoints directly in the browser.',
        to: '/api-explorer',
        cta: 'Open Playground →',
      },
    ],
  },
  aiDataScience: {
    tabLabel: 'AI & Data Science',
    badge: 'AI & DATA INFRASTRUCTURE TRACK',
    title: 'AI & Data Science Workspace Journey',
    subtitle:
      'Provision GPU-backed JupyterLab workspaces, manage Kubernetes quotas, and structure enterprise corpora for RAG retrieval.',
    estimatedTime: '~25 min total path',
    steps: [
      {
        step: '01',
        label: 'Workspace Launch & Conda',
        title: 'JupyterHub User Quickstart & FAQ',
        desc: 'Select CPU or NVIDIA GPU profiles, persist custom Conda kernels on PVCs, and mount shared feature-store datasets.',
        to: '/docs/operational-workflows/jupyterhub/jupyterhub-user-quickstart-faq',
        cta: 'Start Quickstart →',
      },
      {
        step: '02',
        label: 'Cluster Quotas & Recovery',
        title: 'Admin Provisioning & Troubleshooting',
        desc: 'Configure Helm GPU profile limits, diagnose Pending pod scheduling, and recover OOMKilled or Conda environments.',
        to: '/docs/operational-workflows/jupyterhub/jupyterhub-ai-workspace-runbook',
        cta: 'View Admin Runbook →',
      },
      {
        step: '03',
        label: 'Semantic Chunking & llms.txt',
        title: 'Enterprise RAG & AI Retrieval Standard',
        desc: 'Apply H2/H3 semantic chunking rules, YAML metadata filters, and automated build-time llms.txt corpus generation.',
        to: '/docs/security-governance/structuring-docs-for-rag-ai-retrieval',
        cta: 'Read RAG Standard →',
      },
    ],
  },
  secOps: {
    tabLabel: 'SecOps & Compliance',
    badge: 'SECURITY & GOVERNANCE TRACK',
    title: 'Security Operations & Compliance Journey',
    subtitle:
      'Triage critical alerts, automate host containment via REST APIs, and enforce NIST SP 800-53 controls across systems.',
    estimatedTime: '~25 min total path',
    steps: [
      {
        step: '01',
        label: 'Alert Triage & Containment',
        title: 'Security Incident Triage Runbook',
        desc: 'Classify SEV-1 through SEV-4 incidents, preserve forensic artifacts, and follow Mermaid escalation decision trees.',
        to: '/docs/operational-workflows/incident-triage-escalation-runbook',
        cta: 'Open Runbook →',
      },
      {
        step: '02',
        label: 'Programmatic Remediation',
        title: 'Threat Telemetry API Quickstart',
        desc: 'Authenticate with OAuth 2.0 Bearer tokens, query critical alerts, and quarantine compromised hosts via REST API.',
        to: '/docs/how-to-guides/quickstart-threat-telemetry-api',
        cta: 'Query API →',
      },
      {
        step: '03',
        label: 'NIST Controls & Policy',
        title: 'Security Governance & Policies',
        desc: 'Review NIST SP 800-53 / 800-63B cryptographic key lifecycles, trust boundaries, and CI/CD compliance gates.',
        to: '/docs/security-governance',
        cta: 'Inspect Policies →',
      },
    ],
  },
};

export const TRACK_KEYS = ['modeler', 'developer', 'aiDataScience', 'secOps'];
