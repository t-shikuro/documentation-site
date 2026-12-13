---
id: kubernetes-microservice-onboarding
title: "Developer Onboarding - Deploying a Microservice to the Kubernetes Platform"
sidebar_label: Kubernetes Microservice Onboarding
sidebar_position: 6
description: End-to-end developer onboarding guide for bootstrapping a microservice, configuring Helm values, and deploying to ShinCore Kubernetes via GitLab CI/CD.
doc_type: how-to-guide
system_scope: platform-engineering
status: approved
last_reviewed: 2026-12-11
---

| Guide Metadata | Details |
| :--- | :--- |
| **Document ID** | `SOP-DEVEX-K8S-001` |
| **Target Platform** | ShinCore Multi-Tenant Kubernetes (`k8s-apps-stage-01`) |
| **Owner** | Developer Experience & Platform Engineering |
| **Estimated Time** | 15 minutes |
| **Last Reviewed** | December 11, 2026 |

This guide walks application developers through bootstrapping a new microservice, configuring standardized Helm deployment values, and shipping a containerized service to the **ShinCore Kubernetes Platform** via automated GitLab CI/CD pipelines.

---

## 1. Platform Deployment Workflow

```mermaid
flowchart LR
    DEV["Developer Workstation<br/>(shincore-cli + Docker)"] -->|1. Merge Request| GITLAB["GitLab Repository<br/>(CI Lint, Build & Scan)"]
    GITLAB -->|2. Push Signed Image| REG["ShinCore Container Registry<br/>(registry.shincore.internal)"]
    GITLAB -->|3. Update Image Tag| GITOPS["GitOps Environment Repo<br/>(values-stage.yaml)"]
    GITOPS -->|4. Auto-Sync| ARGO["ArgoCD Controller<br/>(k8s-apps-stage-01)"]
    ARGO --> POD["Running Microservice Pod<br/>(TLS 1.3 Mesh + Metrics)"]
```

All services deploy declaratively through **GitOps**: developers push application changes to GitLab, CI builds and signs the container image, and **ArgoCD** reconciles the target namespace automatically.

---

## 2. Prerequisites

Before bootstrapping your service repository, complete the following setup steps and verify your local toolchain:

* **Identity & Access:** Ensure your account belongs to your product team's GitLab SSO group with phishing-resistant MFA active (see [Enterprise Password & Cryptographic Key Management Policy](/docs/security-governance/enterprise-password-key-management-policy#22-multi-factor-authentication-mfa)).
* **Workstation CLI Toolchain:** Install [Docker](https://docker.com), [kubectl](https://kubernetes.io), [Helm](https://helm.sh), and `shincore-cli` (`v2.4+`, see [Modeler Onboarding Manual](/docs/how-to-guides/modeler-onboarding-quickstart#2-workstation-setup)).
* **Staging Namespace:** Request a `team-<service>-stage` namespace through the internal Platform Service Catalog.

Verify your local toolchain versions before continuing:

```bash
docker --version && kubectl version --client && helm version --short && shincore-cli --version
```


---

## 3. Bootstrap the Service Repository

Use `shincore-cli` to generate a compliant microservice repository pre-configured with a multi-stage `Dockerfile`, health endpoints, and a `.gitlab-ci.yml` pipeline:

1. Authenticate your local CLI session against the ShinCore platform gateway:

   ```bash
   shincore-cli auth login --sso
   ```

2. Scaffold a new service project from the approved platform template:

   ```bash
   shincore-cli service init \
     --name telemetry-enricher \
     --team platform-core \
     --runtime python-3.12
   cd telemetry-enricher
   ```

   The generator creates the following standard directory layout:

   ```text
   telemetry-enricher/
   ├── .gitlab-ci.yml          # Automated build, unit test, Trivy scan, and tag promotion
   ├── Dockerfile              # Non-root distroless runtime image
   ├── helm/
   │   ├── Chart.yaml
   │   └── values-stage.yaml   # Staging resource limits, probes, and ingress route
   └── src/
       └── main.py             # Exposes /healthz, /readyz, and /metrics endpoints
   ```

---

## 4. Configure Helm Values and Resource Quotas

Every microservice deployed to `k8s-apps-stage-01` must declare explicit CPU/memory limits and liveness probes so Kubernetes can route traffic and recover unresponsive pods automatically.

:::caution Define Explicit Memory Limits Before Merging
Admission webhooks on `k8s-apps-stage-01` reject pods that omit `resources.limits.memory`. Keep default staging requests conservative (`256Mi`–`512Mi`) unless your service processes in-memory streaming workloads.
:::

1. Open `helm/values-stage.yaml` and verify your ingress hostname, replica count, and resource bounds:

   ```yaml
   replicaCount: 2

   image:
     repository: registry.shincore.internal/platform-core/telemetry-enricher
     tag: "0.1.0"

   service:
     port: 8080

   ingress:
     enabled: true
     host: telemetry-enricher.stage.shincore.internal
     tls: true

   resources:
     requests:
       cpu: 100m
       memory: 256Mi
     limits:
       cpu: 500m
       memory: 512Mi

   probes:
     livenessPath: /healthz
     readinessPath: /readyz
   ```

2. Validate the Helm chart locally before committing:

   ```bash
   helm lint helm/
   helm template telemetry-enricher helm/ -f helm/values-stage.yaml > /dev/null
   ```

---

## 5. Trigger CI/CD Build and Staging Deployment

1. Create a feature branch, commit your scaffolded configuration, and push to GitLab:

   ```bash
   git checkout -b feat/initial-service-setup
   git add .
   git commit -m "feat: bootstrap telemetry-enricher microservice"
   git push -u origin feat/initial-service-setup
   ```

2. Open a Merge Request against `main` in GitLab and verify that all four required CI stages pass:
   * **`test`:** Executes unit tests and enforces minimum coverage thresholds.
   * **`package`:** Builds the non-root container image and pushes it to `registry.shincore.internal`.
   * **`security-scan`:** Verifies zero critical vulnerabilities (`CVE` severity `CRITICAL`).
   * **`promote-stage`:** Updates the image digest in the GitOps environment repository upon merge.

---

## 6. Verification: Confirm Pod Readiness and Telemetry

Within **2 minutes** of merging to `main`, ArgoCD syncs `telemetry-enricher` into your staging namespace.

1. Confirm both replicas report `Running` status with `1/1` ready containers:

   ```bash
   kubectl get pods -n team-telemetry-enricher-stage
   ```

   Expected output:

   ```text
   NAME                                  READY   STATUS    RESTARTS   AGE
   telemetry-enricher-7c8d9f6b54-4k9lm   1/1     Running   0          68s
   telemetry-enricher-7c8d9f6b54-9p2vx   1/1     Running   0          68s
   ```

2. Query the live staging health endpoint over **TLS 1.3** to verify ingress routing:

   ```bash
   curl -s https://telemetry-enricher.stage.shincore.internal/healthz
   ```

   Expected JSON response:

   ```json
   {
     "status": "healthy",
     "service": "telemetry-enricher",
     "version": "0.1.0"
   }
   ```

---

## 7. Troubleshooting Onboarding Failures

| Symptom | Root Cause | Resolution |
| :--- | :--- | :--- |
| **`ImagePullBackOff` in staging** | Namespace lacks pull secret permissions for `registry.shincore.internal`. | Run `shincore-cli namespace sync-secrets --env stage` and restart the rollout (`kubectl rollout restart deployment/telemetry-enricher`). |
| **`502 Bad Gateway` on ingress URL** | Container listens on port `80` or `3000` instead of `service.port` (`8080`). | Align `APP_PORT` in your container environment with `service.port` in `helm/values-stage.yaml`. |
| **Pod restarts every 30 seconds** | `/healthz` endpoint returns non-`200` status or exceeds `initialDelaySeconds`. | Inspect startup logs with `kubectl logs -l app=telemetry-enricher -n team-telemetry-enricher-stage --tail=50`. |
