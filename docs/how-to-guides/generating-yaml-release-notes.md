---
id: generating-yaml-release-notes
title: Generating Automated Release Notes from YAML in Docusaurus
sidebar_label: Generating YAML Release Notes
sidebar_position: 2
description: Learn how to store release notes as structured YAML data and render them automatically in a containerized Docusaurus site.
---

# Generating Automated Release Notes from YAML in Docusaurus

Maintaining release notes directly inside long Markdown files often leads to inconsistent formatting, broken headings, and manual copy-paste errors. By separating **release data** (stored in a structured YAML file) from **presentation** (an MDX React template), you create a single source of truth that updates automatically every time your documentation site builds.

This guide walks you through configuring a containerized Docusaurus site to parse a `releases.yaml` file at build time and render a styled changelog page.

## Prerequisites

Before you begin, ensure you have:

* An existing **Docusaurus v3** project running in Docker (`Dockerfile` or `docker-compose.yml`).
* Basic familiarity with YAML syntax and MDX/JSX components.
* Terminal access to your project's root directory.

---

## Step 1: Install `yaml-loader` in Your Docker Build

Docusaurus uses Webpack under the hood, which does not parse `.yaml` files into JavaScript objects by default. Add `yaml-loader` as a development dependency inside your `Dockerfile` so Webpack can import YAML files directly.

1. Open your `Dockerfile` in the project root.
2. Locate your dependency installation step and add `npm install --save-dev yaml-loader`:

   ```dockerfile
   COPY package*.json ./
   RUN npm ci && npm install --save-dev yaml-loader
   ```

   :::caution Avoid Duplicate `npm ci` Commands
   Do not run `npm ci` a second time after `npm install --save-dev yaml-loader`. Because `npm install` updates `package.json` inside the container image, a subsequent `npm ci` will wipe `node_modules` and fail due to a lockfile mismatch.
   :::

---

## Step 2: Register the Webpack Loader in Docusaurus

Next, add a lightweight inline plugin to `docusaurus.config.js` so Docusaurus passes any imported `.yaml` or `.yml` file through `yaml-loader`.

1. Open `docusaurus.config.js`.
2. Add the `yamlLoaderPlugin` function to your `plugins` array:

   ```javascript
   module.exports = {
     // ... existing site configuration
     plugins: [
       function yamlLoaderPlugin() {
         return {
           name: 'yaml-loader-plugin',
           configureWebpack() {
             return {
               module: {
                 rules: [
                   {
                     test: /\.ya?ml$/,
                     use: 'yaml-loader',
                   },
                 ],
               },
             };
           },
         };
       },
     ],
   };
   ```

---

## Step 3: Create the Structured `releases.yaml` Data File

Create a dedicated data directory and define your changelog entries using consistent keys (`version`, `date`, `added`, `changed`, `fixed`, and `breaking`).

1. Create the file `src/data/releases.yaml`.
2. Add your version history in reverse-chronological order (newest release first):

   ```yaml
   - version: "1.4.0"
     date: "2026-11-28"
     added:
       - "Added a structured YAML-driven Release Notes page to track ongoing site updates."
       - "Published a new operational workflow guide covering team handoff checklists."
     changed:
       - "Updated card hover transitions across the documentation overview grid."
     fixed:
       - "Improved color contrast on admonition banners to meet WCAG AA standards."

   - version: "1.3.0"
     date: "2026-10-15"
     added:
       - "Added a 'Last Updated' timestamp to the footer of all documentation articles."
     breaking:
       - "Reorganized the top navigation menu and moved archived drafts to an Archive section."
   ```

---

## Step 4: Render the YAML Data in an MDX Page

Create a custom page at `src/pages/release-notes.mdx` that imports `releases.yaml` and maps over each entry conditionally. Using conditional rendering (`{release.added && ...}`) ensures that omitted categories (such as a patch release with no breaking changes) do not leave empty headings on the page.

```mdx
---
title: Release Notes
---

import releases from '@site/src/data/releases.yaml';

# Release Notes

{releases.map((release) => (
  <article key={release.version} style={{ marginBottom: '2rem' }}>
    <h2>v{release.version} <small>({release.date})</small></h2>

    {release.added && (
      <>
        <h3>New Additions</h3>
        <ul>
          {release.added.map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      </>
    )}

    {release.changed && (
      <>
        <h3>Changes &amp; Updates</h3>
        <ul>
          {release.changed.map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      </>
    )}

    {release.fixed && (
      <>
        <h3>Fixes &amp; Improvements</h3>
        <ul>
          {release.fixed.map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      </>
    )}

    {release.breaking && (
      <>
        <h3>Structural Changes</h3>
        <ul>
          {release.breaking.map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      </>
    )}
  </article>
))}
```

---

## Step 5: Rebuild and Verify

Rebuild your Docker container so the new dependency, configuration, and data file are compiled into your site:

```bash
docker compose up -d --build
```

### Verification Checklist
* Navigate to `http://localhost:3000/documentation-site/release-notes` (or `http://localhost:3000/release-notes` if using a root `baseUrl`) in your browser.
* Confirm that each version block renders in the exact order listed in `src/data/releases.yaml`.
* Verify that releases without `breaking` or `fixed` entries omit those subheadings cleanly.

---

## Troubleshooting

| Error Message | Cause | Resolution |
| :--- | :--- | :--- |
| `Module not found: Can't resolve '@site/src/data/releases.yaml'` | The file path or extension does not match, or `.dockerignore` excludes `*.yaml` files. | Confirm the file is saved at `src/data/releases.yaml` and remove any `*.yaml` exclusions from `.dockerignore`. |
| `You may need an appropriate loader to handle this file type` | Docusaurus has not loaded `yaml-loader` in `docusaurus.config.js`. | Verify the `yamlLoaderPlugin` rule is inside the top-level `plugins` array and restart the container. |
