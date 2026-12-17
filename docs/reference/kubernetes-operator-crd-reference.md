---
title: Kubernetes Operator & Cluster CRD Reference
description: Declarative Custom Resource Definition (CRD) schema, YAML manifests, lifecycle reconciliation, and kubectl troubleshooting for the ShinCore Kubernetes Operator.
doc_type: reference
system_scope: kubernetes
status: approved
last_reviewed: 2026-12-16
sidebar_position: 3
---

# Kubernetes Operator & Cluster CRD Reference

The **ShinCore Kubernetes Operator** automates provisioning, rolling upgrades, TLS rotation, and persistent storage scaling for distributed streaming and simulation clusters using a declarative Custom Resource Definition (`ShinCoreCluster`).

Instead of manually managing `StatefulSet`, `Service`, and `ConfigMap` manifests, platform engineers declare desired cluster state in YAML and let the Operator reconciliation loop converge the cluster.

---

## Reconciliation Architecture

When you apply or update a `ShinCoreCluster` manifest, the Operator controller watches Kubernetes API events and reconciles underlying workloads in deterministic order.

```mermaid
flowchart LR
    A[kubectl apply -f cluster.yaml] --> B[Kubernetes API Server]
    B --> C[ShinCore Operator Controller]
    C --> D[Provision Headless Services & TLS Secrets]
    D --> E[Reconcile StatefulSet & PersistentVolumeClaims]
    E --> F[Update .status.conditions & Ready Replicas]
```

---

## Declarative Cluster Manifest (`ShinCoreCluster`)

Save the following manifest as `shincore-cluster.yaml` to deploy a three-node production cluster with automated TLS, rack-aware scheduling, and persistent NVMe storage.

```yaml
apiVersion: platform.shincore.io/v1alpha1
kind: ShinCoreCluster
metadata:
  name: prod-telemetry-cluster
  namespace: shincore-system
  labels:
    environment: production
    team: platform-data
spec:
  version: "v2.4.0"
  replicas: 3
  clusterDomain: cluster.local
  rackAwareness:
    enabled: true
    topologyKey: topology.kubernetes.io/zone
  resources:
    requests:
      cpu: "2"
      memory: "8Gi"
    limits:
      cpu: "4"
      memory: "16Gi"
  storage:
    storageClassName: gp3-encrypted
    size: 500Gi
    retainOnDelete: true
  tls:
    enabled: true
    certManagerIssuerRef:
      name: shincore-internal-ca
      kind: ClusterIssuer
  observability:
    prometheusScrape: true
    metricsPort: 9644
```

Apply the manifest to your target namespace:

```bash
kubectl apply -f shincore-cluster.yaml -n shincore-system
```

---

## CRD Specification (`spec`) Reference

### Core Cluster & Scheduling Fields

| Parameter | Type | Default | Required | Description |
| :--- | :--- | :--- | :--- | :--- |
| `spec.version` | `string` | — | Yes | Target semantic version tag for the cluster runtime image (for example, `"v2.4.0"`). |
| `spec.replicas` | `integer` | `3` | Yes | Number of broker/worker pods in the `StatefulSet`. Use an odd number (`3`, `5`, `7`) to maintain Raft quorum. |
| `spec.clusterDomain` | `string` | `"cluster.local"` | No | Internal Kubernetes DNS domain used for peer-to-peer pod discovery. |
| `spec.rackAwareness.enabled` | `boolean` | `false` | No | Distributes replicas across distinct availability zones to survive single-zone outages. |
| `spec.rackAwareness.topologyKey` | `string` | `"topology.kubernetes.io/zone"` | No | Node label key evaluated by the scheduler when `rackAwareness.enabled` is `true`. |

### Compute, Storage & Security Fields

| Parameter | Type | Default | Required | Description |
| :--- | :--- | :--- | :--- | :--- |
| `spec.resources.requests.cpu` | `string` | `"1"` | No | Minimum guaranteed CPU cores scheduled per pod. |
| `spec.resources.requests.memory` | `string` | `"4Gi"` | No | Minimum guaranteed memory scheduled per pod. |
| `spec.storage.storageClassName` | `string` | `"standard"` | Yes | Kubernetes `StorageClass` used to dynamically provision `PersistentVolumeClaim` volumes. |
| `spec.storage.size` | `string` | `"100Gi"` | Yes | Persistent volume capacity per replica. Supports online volume expansion if the `StorageClass` allows it. |
| `spec.storage.retainOnDelete` | `boolean` | `true` | No | Preserves underlying `PersistentVolumeClaim` disks when the `ShinCoreCluster` resource is deleted. |
| `spec.tls.enabled` | `boolean` | `true` | No | Enforces mutual TLS (mTLS) across internal peer traffic and external client listeners. |
| `spec.tls.certManagerIssuerRef.name` | `string` | — | Conditional | Name of the `cert-manager` `Issuer` or `ClusterIssuer` used to mint leaf certificates. Required when `spec.tls.enabled` is `true`. |

---

## Status Conditions & Lifecycle Verification

After applying the manifest, inspect `.status.conditions` to verify that the Operator completed reconciliation:

```bash
kubectl get shincorecluster prod-telemetry-cluster -n shincore-system -o wide
```

Expected output once all replicas pass readiness probes:

```text
NAME                     VERSION   REPLICAS   READY   STATUS    AGE
prod-telemetry-cluster   v2.4.0    3          3       Healthy   4m12s
```

### Status Condition States

| Condition Type | Expected Status | Meaning |
| :--- | :--- | :--- |
| `ClusterReady` | `True` | All desired replicas are running, joined to quorum, and passing health checks. |
| `RollingUpgradeInProgress` | `False` | No version upgrade or configuration restart is currently draining pods. |
| `CertificatesValid` | `True` | Leaf TLS secrets exist, match the configured issuer, and are outside the 14-day renewal window. |
| `Degraded` | `False` | Quorum is intact and zero pods report `CrashLoopBackOff` or `Pending` states. |

---

## Troubleshooting Operator Reconciliation

### 1. Cluster Stuck in `Pending` or `Degraded` State
Inspect controller events and condition messages on the Custom Resource:

```bash
kubectl describe shincorecluster prod-telemetry-cluster -n shincore-system
```

* **Cause (`Insufficient cpu` or `volume node affinity conflict`):** Worker nodes lack requested resources or matching availability-zone labels for `rackAwareness`.
* **Resolution:** Verify available node capacity with `kubectl describe nodes` or adjust `spec.resources.requests` to match node allocatable limits.

### 2. TLS Secret Mount Timeout (`CertificatesValid: False`)
Check whether `cert-manager` issued the leaf certificate secret in the target namespace:

```bash
kubectl get certificate,secret -n shincore-system -l app.kubernetes.io/instance=prod-telemetry-cluster
```

* **Cause:** Referenced `ClusterIssuer` does not exist or failed ACME/CA validation.
* **Resolution:** Inspect `kubectl describe certificate -n shincore-system` and confirm `spec.tls.certManagerIssuerRef.name` matches an active issuer.

### 3. Rolling Upgrade Paused Mid-Rollout
If a rolling upgrade halts after updating one replica, inspect the Operator controller logs for quorum-safety blocks:

```bash
kubectl logs -n shincore-system -l control-plane=shincore-operator --tail=100
```

* **Cause:** The Operator blocks subsequent pod restarts until the newly upgraded replica rejoins quorum and reports `ClusterReady: True`.
* **Resolution:** Check pod logs on the updated replica (`kubectl logs prod-telemetry-cluster-2 -n shincore-system`) to resolve startup configuration errors before the rollout resumes.
