---
title: "Quick Start Guide: Creating Rules in Asana"
slug: /quickstart-rules
sidebar_position: 3
description: Step-by-step quick-start guide for building custom Trigger-Condition-Action automation rules in Asana projects.
doc_type: operational-workflow
system_scope: operations
status: approved
last_reviewed: 2026-12-11
---
import asana_rules from '../../../static/img/asana_rules.gif';

# Quick Start Guide: Creating Rules in Asana

Asana rules automate repetitive project management tasks—such as routing work across sections, assigning reviewers, and updating due dates—whenever a specific event occurs.

---

## Rule Logic Building Blocks

Every custom rule combines a **Trigger** and an **Action**, with optional **Conditions** to narrow when the automation runs:

| Component | Role in Automation | Examples |
| :--- | :--- | :--- |
| **Trigger** | The event that initiates the rule. | Task added to a section, `Status` custom field changed, or due date approaching. |
| **Condition** *(Optional)* | Criteria that must be true before the action runs. | Priority equals `High`, task is incomplete, or assignee is unassigned. |
| **Action** | The automated update Asana executes. | Move task to another section, assign a reviewer, post a comment, or create a subtask. |

Rules can evaluate and modify standard task attributes—including **Sections**, **Assignees**, **Due Dates**, **Custom Fields**, and connected **Integrations** (such as Slack or Jira).

---

## Step-by-Step: Create a Custom Rule

<figure>
  <img src={asana_rules} alt="Animated walkthrough demonstrating how to open the Customize menu and configure a custom rule in Asana" />
  <figcaption><strong>Figure 1.</strong> Navigating to the Customize panel and configuring a custom rule in Asana.</figcaption>
</figure>

1. Open your target project in Asana and select **Customize** in the top-right toolbar.
2. Scroll to the **Rules** section and select **+ Add rule**.
3. Select **Create custom rule** to open the rule builder.
4. Select **+ Add trigger** and choose the event that starts your automation (for example, *Custom field `Status` changed*).
5. *(Optional)* Select **+ Add condition** to restrict the rule to specific criteria (for example, *`Status` is set to `Review`*).
6. Select **+ Add action** and choose the automated outcome (for example, *Move task to the `Review` section* and *Assign to Creative Lead*).
7. Enter a clear, descriptive rule name in the top-left field (for example, `Route Ready Drafts to Review`), then select **Publish rule** (or **Save**).

---

## Verify Your Rule

Before relying on a new rule in an active sprint, test the automation end to end:

1. Create a test task in your project and perform the exact trigger event (such as changing the `Status` field).
2. Confirm Asana executes every configured action—verifying section movement, assignee updates, and automated comments.
3. Delete or archive the test task once verification succeeds.

:::tip Naming Convention for Rule Maintainability
Name rules using a consistent **`[Stage] → [Outcome]`** pattern (for example, `Status: Review → Move to Review & Assign Lead`). Clear names make it easy for team members to audit and troubleshoot rules as projects scale.
:::

---

## Next Steps

* **See It in Action:** Continue to [A Simple Example of a Workflow](./example_wfl.md) to walk through a complete end-to-end automated content production pipeline.
