---
title: "Map Out a Workflow in 5 Simple Steps"
slug: /map-your-workflow
sidebar_position: 2
description: Step-by-step procedural guide for creating an Asana project, defining workflow sections, configuring custom fields, and documenting stage handoffs.
doc_type: operational-workflow
system_scope: operations
status: approved
last_reviewed: 2026-12-11
---
import addsection from '../../../static/img/addsection.png';
import addfield from '../../../static/img/addfield.png';
import overview from '../../../static/img/overview.png';

# Map Out a Workflow in 5 Simple Steps

:::info Prerequisites
This guide assumes basic familiarity with navigating Asana projects, creating tasks, and switching between project views.
:::

---

## Step 1: Create a Project

1. Select **+ Create** in the top-left navigation bar and choose **Project** from the drop-down menu.
2. Choose one of the three project setup options:
   * **Blank project** (recommended when building a custom workflow from scratch)
   * **Use a template**
   * **Import spreadsheet**
3. Enter your project name, choose your preferred default view, and select **Create project**.

---

## Step 2: List and Sequence Your Tasks

1. Select **+ Add new** (or press `Tab+Q`) to create your initial project tasks.
2. Arrange tasks in the chronological order your team executes them.
3. Break complex deliverables into smaller subtasks so each handoff point is clearly visible.

---

## Step 3: Define Workflow Sections

1. Open the **Workflow** tab at the top of your project view and select **+ Add section**.
2. Identify the decision gates or review stages that transition tasks from intake to completion.
3. Replace the default `Untitled section` label with a clear stage name (such as `Initiation`, `Production`, `Review`, or `Done`) as shown in **Figure 1**.
4. Repeat this process until every major stage of your workflow has a dedicated section.

<figure>
  <img src={addsection} alt="Asana Workflow tab showing how to add and name a new workflow section" />
  <figcaption><strong>Figure 1.</strong> Adding and naming a stage section in the Asana Workflow tab.</figcaption>
</figure>

---

## Step 4: Add Custom Fields for Automation (Optional)

Custom fields act as structured triggers for Asana automation rules.

1. Switch to the **List** tab to view all sections created in **Step 3**.
2. Select **Add field** at the right edge of the task table to create a custom field column (for example, `Status`, `Priority`, or `Team`) as shown in **Figure 2**.

<figure>
  <img src={addfield} alt="Asana List view showing the Add field button to create a custom Status column" />
  <figcaption><strong>Figure 2.</strong> Adding a custom field column in the Asana List view.</figcaption>
</figure>

---

## Step 5: Document Stage Rules in the Project Overview (Optional)

1. Open the **Overview** tab and select the **Project description** box.
2. Document the exact triggers, owners, and actions that move tasks from one section to the next (**Figure 3**).
3. Use this written outline as your team's Standard Operating Procedure (SOP) before configuring automated rules.

<figure>
  <img src={overview} alt="Asana Overview tab displaying documented workflow stages and handoff instructions in the Project description" />
  <figcaption><strong>Figure 3.</strong> Example of documented workflow stages and handoff rules in the Project description.</figcaption>
</figure>

---

## Next Steps

* **Automate Stage Handoffs:** Continue to [Quick Start Guide: Creating Rules in Asana](./quickstart_rules.md) to turn your documented handoff rules into automated `Trigger → Action` workflows.
