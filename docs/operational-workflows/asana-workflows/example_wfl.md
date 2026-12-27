---
title: "A Simple Example of a Workflow"
slug: /example-workflow
sidebar_position: 4
description: End-to-end example of an automated Asana content production and approval workflow driven by custom Status field rules.
doc_type: operational-workflow
system_scope: operations
status: approved
last_reviewed: 2026-12-11
---
import corepro from '../../../static/img/corepro.png';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# A Simple Example of a Workflow

## Purpose & Audience

This walkthrough demonstrates how a **Project Manager (PM)** and **Content / Creative Lead (CL)** automate a multi-stage deliverable lifecycle in Asana. By tying automation rules to a custom **Status** field, Asana routes tasks across intake, production, two-tier quality control, and stakeholder sign-off without manual drag-and-drop updates.

* **Project Managers (PMs):** Define task requirements, manage schedules, coordinate stakeholder feedback, and track overall delivery progress.
* **Creative / Content Leads (CLs):** Validate brief completeness, assign specialists, and verify deliverable quality prior to stakeholder review.

### Operational Benefits
* **Clear Ownership:** Every workflow stage assigns a single accountable owner and due date.
* **Automated Routing:** Changing the `Status` custom field moves tasks across sections and triggers approval requests automatically.
* **Built-In Quality Gates:** Two-stage internal verification prevents incomplete drafts from reaching external stakeholders.

---

## Workflow Stage Overview

:::info How Automation Triggers in This Example
In this workflow, Asana moves tasks between sections and assigns reviewers automatically whenever the **Status** custom field changes.
:::

<figure>
  <img src={corepro} alt="Asana workflow diagram showing automated task transitions across Initiation, Production, Review, Approval, Evaluation, and Revisions stages" />
    <figcaption><strong>Figure 1.</strong> Asana board sections mapped to simplified guide stages (Task Start & Scope Definition to Initiation, Production, Inspection to Review, Validation to Approval, Submitted for Customer Evaluation to Evaluation, Modifications Requested to Revisions, and Done).</figcaption>
</figure>

---

## Stage 1: Initiation (Intake & Brief Validation)

The workflow begins when a PM scopes a new deliverable.

1. The **PM** creates a task in the **Initiation** section, writes clear acceptance criteria, and attaches reference files.
2. The **PM** assigns the task to the **CL** and uses `@mention` in a comment to request triage.
3. The **CL** reviews the task brief and selects one of the following paths:

<Tabs>
  <TabItem value="sufficient" label="Sufficient Instructions" default>

  1. The **CL** replies via `@mention` recommending a specialist assignee.
  2. The **PM** populates the task's **Due Date**, **Team**, and **Assignee** fields, then sets **Status** to `Production`.
  3. **Automation:** Asana moves the task into the **Production** section automatically.

  </TabItem>
  <TabItem value="insufficient" label="Insufficient Instructions">

  1. The **CL** replies via `@mention` specifying missing requirements or assets.
  2. The **CL** sets **Status** to `Insufficient`.
  3. **Automation:** Asana reassigns the task back to the **PM** and posts a clarification alert.

  </TabItem>
</Tabs>

---

## Stage 2: Production (Active Execution)

1. The assigned specialist completes the deliverable according to the task brief.
2. Upon completion, the assignee sets **Status** to `Review`.
3. **Automation:** Asana clears the current assignee, notifies the **CL**, and moves the task into the **Review** section.

---

## Stage 3: Review (First Quality Check)

1. **Automation:** Asana generates an **Approval Request**, assigns it to the **CL**, and sets a review due date.
2. The **CL** inspects the deliverable and records a decision:

<Tabs>
  <TabItem value="approved-review" label="Approved" default>

  1. The **CL** marks the approval request **Approved**.
  2. **Automation:** Asana sets **Status** to `Approval`, notifies the **PM**, and moves the task into the **Approval** section.

  </TabItem>
  <TabItem value="rejected-review" label="Changes Requested">

  1. The **CL** marks the approval request **Changes Requested**.
  2. The **CL** posts required edits via `@mention`, reassigns the task to the specialist, and sets **Status** to `Production`.
  3. **Automation:** Asana moves the task back to the **Production** section.

  </TabItem>
</Tabs>

---

## Stage 4: Approval (Second Quality Check)

1. **Automation:** Asana generates a second **Approval Request**, assigns it to the **PM**, and sets a due date.
2. The **PM** verifies alignment with stakeholder requirements and records a decision:

<Tabs>
  <TabItem value="approved-final" label="Approved" default>

  1. The **PM** marks the approval request **Approved**.
  2. **Automation:** Asana sets **Status** to `Evaluation`, creates a client-delivery subtask assigned to the **PM**, and moves the task to the **Evaluation** section.
  3. The **PM** delivers the work to the stakeholder and marks the delivery subtask complete.

  </TabItem>
  <TabItem value="rejected-final" label="Changes Requested">

  1. The **PM** marks the approval request **Changes Requested**.
  2. The **PM** posts required edits via `@mention`, updates the due date, reassigns the task to the specialist, and sets **Status** to `Production`.
  3. **Automation:** Asana moves the task back to the **Production** section.

  </TabItem>
</Tabs>

---

## Stage 5: Evaluation & Revisions (Stakeholder Sign-Off)

1. **Automation:** Asana assigns the task to the **PM** and sets a due date for stakeholder feedback.
2. Based on stakeholder feedback, the **PM** completes the workflow:

<Tabs>
  <TabItem value="done" label="Approved by Stakeholder" default>

  1. The **PM** sets **Status** to `Done` and marks the task **Complete**.
  2. **Automation:** Asana moves the task into the **Done** section and archives it from active sprint views.

  </TabItem>
  <TabItem value="revisions" label="Revisions Requested">

  1. The **PM** sets **Status** to `Revision` and logs stakeholder feedback in the task comments.
  2. **Automation:** Asana moves the task into the **Revisions** section, generates a revision subtask assigned to the specialist, and notifies the **CL**.
  3. Once revisions finish, the task re-enters **Stage 3: Review**.

  </TabItem>
</Tabs>

---

## Next Steps

* **Review Automation Rules:** Revisit [Quick Start Guide: Creating Rules in Asana](./quickstart_rules.md) to configure the exact `Status` field triggers used in Stages 1–5.
* **Return to Overview:** Browse all guides in [Asana Workflows](./index.mdx).
