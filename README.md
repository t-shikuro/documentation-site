# Website

This website is built using [Docusaurus](https://docusaurus.io/), a modern static website generator, and containerized in Docker. 

### Installation

```
$ yarn
```

### Local Development

```
$ yarn start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

### Build

```
$ yarn build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

### Deployment

Using SSH:

```
$ USE_SSH=true yarn deploy
```

Not using SSH:

```
$ GIT_USER=<Your GitHub username> yarn deploy
```

If you are using GitHub pages for hosting, this command is a convenient way to build the website and push to the `gh-pages` branch.

### How Release Notes Work on this Site
Release notes are managed as structured data in src/data/releases.yaml rather than manually edited Markdown files.
• Single Source of Truth: All version numbers, release dates, and change categories live in one YAML file.
• Consistent Formatting: At build time, Docusaurus parses releases.yaml via yaml-loader and automatically renders a standardized, accessible changelog at /release-notes.
• Easy Updates: To publish a new release, add a new version block to the top of src/data/releases.yaml—no HTML or JSX changes required.
