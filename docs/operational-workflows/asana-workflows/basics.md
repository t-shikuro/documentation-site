---
title: "Workflow Basics"
slug: /basics
sidebar_position: 1
description: Core Asana workflow concepts, automation building blocks, and fixed-deadline project characteristics.
doc_type: operational-workflow
system_scope: operations
status: approved
last_reviewed: 2026-12-11
---
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import DocCardList from '@theme/DocCardList';

# Understanding Workflow Basics

:::info Prerequisites
These guides assume basic familiarity with navigating Asana workspaces, creating tasks, and assigning due dates.
:::

## What Is a Workflow?

A **workflow** defines a repeatable sequence of stages, ownership handoffs, and automated actions that move work from intake to completion. In **ShinCore Technologies**, project leads use Asana workflows to eliminate manual status tracking, enforce quality reviews, and keep cross-functional deliverables on schedule.

---

## Core Asana Workflow Building Blocks

Combine these native Asana components to automate task routing and status updates:

| Component | Role in a Workflow |
| :--- | :--- |
| **Projects** | Central container that organizes tasks into sequential stage columns or sections. |
| **Tasks & Subtasks** | Actionable work items with a single owner, due date, and acceptance criteria. |
| **Custom Fields** | Structured metadata (such as `Status`, `Priority`, or `Team`) that triggers automated rules. |
| **Rules** | `Trigger → Action` automations that move tasks, assign reviewers, or post comments when a field changes. |
| **Forms** | Standardized intake questionnaires that convert external requests into structured tasks automatically. |
| **Templates** | Reusable project blueprints pre-configured with sections, custom fields, and automation rules. |
| **Integrations** | Native connectors that sync task updates with Slack, email, or time-tracking tools. |

---

## Fixed-Deadline Project Characteristics

Fixed-deadline projects follow a linear schedule tied to a non-negotiable launch or delivery date.

<Tabs>
  <TabItem value="features" label="Key Characteristics" default>

  * **Defined Start and End Dates:** Work progresses through sequential stages within a fixed schedule.
  * **Scoped Deliverables:** Each project tracks a bounded set of tasks tied to a concrete output.
  * **Sequential Handoffs:** Downstream review and approval stages depend on upstream production tasks finishing first.
  * **Milestone Accountability:** Stage-level due dates surface bottlenecks before they threaten the final launch date.

  </TabItem>
  <TabItem value="examples" label="Common Examples">

  * Product launch and documentation release campaigns
  * Enterprise website redesigns
  * Security audit readiness and compliance sprints
  * Conference and webinar production schedules

  </TabItem>
</Tabs>

---

<DocCardList />
